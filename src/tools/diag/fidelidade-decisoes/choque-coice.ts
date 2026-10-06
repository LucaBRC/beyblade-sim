// claude---(fidelidade-decisoes)
// Comportamento 5: por que o Pegasus alvo recebe só 0,61× o m·Δv da Leone? Mesmo atacante (Pegasus, lado 0) contra a Leone e
// contra outro Pegasus. Por sequência de choque: Δv horizontal e m·Δv do alvo, impulso normal total (Σ forca·dt dos contatos
// bey × bey), velocidade de aproximação antes, inclinação da normal (a conta do teto de 60°), altura do ponto no quadro do alvo.
//   node src/tools/diag/fidelidade-decisoes/choque-coice.ts [--sementes 20] [--teto 20]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, comandosDeLancamento } from '../../bancada/duelo.ts';
import { criarMundo, enfileirar, passo, DT, fundoDaPonta } from '../../../sim/mundo.ts';
import { eixo } from '../../../sim/corpo.ts';
import { dot, sub } from '../../../core/vec3.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const op = (n: string, p: number) => { const i = args.indexOf(`--${n}`); return i >= 0 ? Number(args[i + 1]) : p; };
const [nSem, teto] = [op('sementes', 20), op('teto', 20)];
const dados = await carregarDadosNode();
const base = criarBancada(dados);
// contrafactuais só em memória: atrito (--mm-atrito) e restituição (--mm-rest) do par metal × metal
const mm = base.materiais['metal-metal'], mu = op('mm-atrito', mm.atrito), er = op('mm-rest', mm.restituicao);
const banc = { ...base, materiais: { ...base.materiais, 'metal-metal': { ...mm, atrito: mu, restituicao: er } } };
console.log(`metal × metal: atrito ${mu} (dado ${mm.atrito}), restituição ${er} (dado ${mm.restituicao})`);
const PEG = 'storm-pegasus-105rf', alvos = ['rock-leone-145wb', PEG];
const media = (x: number[]) => (x.length ? x.reduce((a, b) => a + b, 0) / x.length : NaN);
console.log(rotulo(carimbar()), `atacante ${PEG} (lado 0), ${nSem} sementes, ${teto} s`);
console.log('\nalvo | massa (g) | I1 (kg·m²) | seq. | Δv alvo (m/s; ao longo da linha dos centros / transversal) | m·Δv (mN·s) | Σjn (mN·s) | aproximação (m/s) | normal acima da horizontal (°, média / máx) | % com normal ≥ 55° | altura no alvo (mm)');
for (const alvo of alvos) {
  const sa = banc.spec(PEG), sb = banc.spec(alvo);
  const dv: number[] = [], dvr: number[] = [], dvt: number[] = [], jn: number[] = [], ap: number[] = [], inc: number[] = [], alt: number[] = [];
  for (let s = 1; s <= nSem; s++) {
    const m = criarMundo({ chao: banc.chao, beys: [sa, sb], semente: s, materiais: banc.materiais, arena: banc.arena, fatosContato: { cada: 1 } });
    for (const c of comandosDeLancamento(banc, [sa, sb], s)) enfileirar(m, c);
    let aberta = false, eixo0 = [1, 0], vb0 = [0, 0], somaJn = 0, grau = 0, nMax = 0, ap0 = 0, h0 = 0, n = 0,
    ant: { vb: number[]; ap: number; h: number; e: number[] } | null = null;
    while (m.tick * DT < teto) {
      const fatos = passo(m);
      const [a, b] = m.corpos as [typeof m.corpos[0], typeof m.corpos[0]];
      if (fatos.some((f) => f.tipo === 'choque') && !aberta && ant) {
        aberta = true; eixo0 = ant.e; vb0 = ant.vb; ap0 = ant.ap; h0 = ant.h; somaJn = 0; grau = 0; nMax = 0; n = 0;
      }
      if (aberta) for (const f of fatos) if (f.tipo === 'contato' && f.par === 'bey-bey') {
        somaJn += f.forca * DT; const el = Math.asin(Math.min(1, Math.abs(f.normal.y)));
        grau += el; nMax = Math.max(nMax, el); n++;
        inc.push(el * 180 / Math.PI);
      }
      if (aberta && (!m.emContato.has(1) || !a.ativo || !b.ativo)) {
        aberta = false;
        {
          const ux = b.v.x - vb0[0]!, uz = b.v.z - vb0[1]!; dv.push(Math.hypot(ux, uz)); dvr.push(ux * eixo0[0]! + uz * eixo0[1]!);
          dvt.push(-ux * eixo0[1]! + uz * eixo0[0]!);
        } jn.push(somaJn);
        ap.push(ap0); alt.push(h0);
      }
      const rel = sub(a.v, b.v), d = sub(a.p, b.p), dn = Math.hypot(d.x, d.y, d.z) || 1;
      const dh = Math.hypot(d.x, d.z) || 1;
      ant = { vb: [b.v.x, b.v.z], e: [-d.x / dh, -d.z / dh], ap: -dot(rel, d) / dn, h: dot(sub(a.p, fundoDaPonta(b)), eixo(b)) };
    }
  }
  const mb = sb.massa;
  console.log(
    `${alvo} | ${(mb * 1000).toFixed(1)} | ${sb.I1.toExponential(2)} | ${dv.length} | ${media(dv).toFixed(3)} (${media(dvr).toFixed(2)} / ${
      media(dvt.map(Math.abs)).toFixed(2)
    }) | ${
      (media(dv) * mb * 1e3).toFixed(1)
    } | ${(media(jn) * 1e3).toFixed(1)} | ${media(ap).toFixed(2)} | ${media(inc).toFixed(1)} / ${Math.max(...inc).toFixed(1)} | ${
      (100 * inc.filter((x) => x >= 55).length / inc.length).toFixed(0)
    } | ${(media(alt) * 1000).toFixed(1)} (altura do centro do atacante, só referência)`
  );
}
