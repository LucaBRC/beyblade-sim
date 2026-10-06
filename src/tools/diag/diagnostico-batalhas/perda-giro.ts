// claude---(diagnostico-batalhas)
// O 1º choque por dentro: roda cada duelo até 100 ms depois do 1º choque e mede, por bey,
//  - o giro (ω·eixo) que fica e a inclinação 100 ms depois, e o |v| horizontal antes e depois;
//  - o orçamento do momento angular no eixo nos 10 ms do choque, pelo fato `contato` a cada tick (só saída, não muda o
//    hash): a parte que o IMPULSO NORMAL tira, ((ponto − p) × n·jn)·eixo (o braço que a normal do flanco tem em torno do
//    eixo), contra a variação total de L·eixo. O resto é o atrito do par, a ponta e a roda no chão.
// uso: [DIAG_PHI=10] node src/tools/diag/diagnostico-batalhas/perda-giro.ts <variante> [--sementes 1]
import { register } from 'node:module';

if (process.env.DIAG_PHI) register('./gancho-normal.ts', import.meta.url);
const { carregarDadosNode } = await import('../../node/carregar-dados.ts');
const { criarBancada } = await import('../../bancada/duelo.ts');
const { criarPrng } = await import('../../../core/prng.ts');
const { cross, dot, sub, scale } = await import('../../../core/vec3.ts');
const { eixo, giro } = await import('../../../sim/corpo.ts');
const { enfileirar, inclinacao, passo, DT } = await import('../../../sim/mundo.ts');
const { criarMundoDeJogo } = await import('../../../regras/mundo.ts'); // claude---(a2-ganchos)
const { lancamento, perturbar } = await import('../../bancada/lancamentos.ts');
const { ajuste } = await import('./variantes.ts');
const { BEYS_PADRAO } = await import('./beys.ts');

const v = process.argv[2] ?? 'pura';
const i = process.argv.indexOf('--sementes');
const sementes = (i < 0 ? '1' : process.argv[i + 1]!).split(',').map(Number);
const dados = await carregarDadosNode();
const banc0 = criarBancada(dados), aj = ajuste(dados, v), banc = aj.banc(banc0);
const beys = [...BEYS_PADRAO];
const q = (xs: number[], p: number): number => [...xs].sort((a, b) => a - b)[Math.floor(p * xs.length)] ?? NaN;
const fica: number[] = [], incl: number[] = [], vAntes: number[] = [], vDepois: number[] = [], parteNormal: number[] = [];
for (let a = 0; a < beys.length; a++) for (let b = a + 1; b < beys.length; b++) for (const s of sementes) {
  const specs = [aj.spec(banc.spec(beys[a]!)), aj.spec(banc.spec(beys[b]!))];
  const m = criarMundoDeJogo(
    { chao: banc.chao, beys: specs, semente: s, materiais: banc.materiais, arena: banc.arena, arcade: aj.regras, fatosContato: { cada: 1 } }
  );
  const prng = criarPrng(s);
  [0, 1].forEach((l) => {
    const p = perturbar(lancamento(specs[l]!, l as 0 | 1, 'normal', banc.omegaLancador), prng);
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: l, params: aj.lancar ? aj.lancar(p) : p });
  });
  let antes: number[] | null = null, L0: number[] = [], t1 = -1, sv = 0, vh0 = 0;
  const dNormal = [0, 0], dTotal = [0, 0];
  while (m.tick < 60 / DT) {
    aj.antes?.(m);
    const g = m.corpos.map((c) => Math.abs(giro(c))), L = m.corpos.map((c) => dot(c.L, eixo(c)));
    const vh = Math.max(...m.corpos.map((c) => Math.hypot(c.v.x, c.v.z)));
    const fatos = passo(m);
    if (t1 < 0 && fatos.some((f) => f.tipo === 'choque')) { antes = g; L0 = L; t1 = m.tick; vh0 = vh; }
    if (t1 >= 0 && m.tick - t1 < 0.01 / DT) {
      for (const f of fatos) {
        if (f.tipo !== 'contato' || f.par !== 'bey-bey') continue;
        [f.a, f.b].forEach((k, lado) => {
          const c = m.corpos[k]!, J = scale(f.normal, (lado === 0 ? 1 : -1) * f.forca * m.dt);
          dNormal[k] = dNormal[k]! + dot(cross(sub(f.ponto, c.p), J), eixo(c));
        });
      }
      if (m.tick - t1 === Math.round(0.01 / DT) - 1) m.corpos.forEach((c, k) => { dTotal[k] = dot(c.L, eixo(c)) - L0[k]!; });
    }
    if (t1 >= 0) sv = Math.max(sv, ...m.corpos.map((c) => Math.hypot(c.v.x, c.v.z)));
    if (t1 >= 0 && m.tick - t1 >= 0.1 / DT) break;
    if (!m.corpos.every((c) => c.ativo)) break;
  }
  if (!antes) continue;
  m.corpos.forEach((c, k) => {
    fica.push(c.ativo ? Math.abs(giro(c)) / antes![k]! : NaN);
    incl.push((inclinacao(c) * 180) / Math.PI);
    // só onde o giro caiu de verdade (> 2% de L): a fração da queda que veio do braço da normal
    const perdeu = -Math.sign(L0[k]!) * dTotal[k]!;
    if (perdeu > 0.02 * Math.abs(L0[k]!)) parteNormal.push((-Math.sign(L0[k]!) * dNormal[k]!) / perdeu);
  });
  vAntes.push(vh0); vDepois.push(sv);
}
const ok = fica.filter(Number.isFinite);
const nome = process.env.DIAG_PHI ? `${v}+phi${process.env.DIAG_PHI}` : v;
console.log(
  `${nome}: ${vDepois.length} duelos · giro que fica 100 ms depois do 1º choque: p10 ${q(ok, 0.1).toFixed(2)} · p25 ${
    q(ok, 0.25).toFixed(2)
  } · mediana ${q(ok, 0.5).toFixed(2)} · eliminados em 100 ms ${
    fica.length - ok.length
  }/${fica.length}`
);
console.log(
  `  inclinação 100 ms depois: mediana ${q(incl, 0.5).toFixed(0)}° · > 30°: ${
    incl.filter((x) => x > 30).length
  }/${incl.length} · |v| máx antes ${q(vAntes, 0.5).toFixed(2)} → depois ${q(vDepois, 0.5).toFixed(2)} m/s (medianas)`
);
console.log(
  `  dos beys que perderam > 2% de L nos 10 ms do choque (${parteNormal.length}): fração da perda que veio do braço do impulso normal: p25 ${
    q(parteNormal, 0.25).toFixed(2)
  } · mediana ${q(parteNormal, 0.5).toFixed(2)} · p75 ${q(parteNormal, 0.75).toFixed(2)}`
);
