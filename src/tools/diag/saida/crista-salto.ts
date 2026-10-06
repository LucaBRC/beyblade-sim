// claude---(diag-saida)
// Salto na Tornado Ridge (duelo Pegasus × L-Drago): energia total e Baumgarte da ponta tick a tick.
//   node src/tools/diag/saida/crista-salto.ts [semente 6] [corpo 0] [t0 s] [t1 s]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, comandosDeLancamento } from '../../bancada/duelo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { rastrear } from './rastro.ts';

const [s = 6, i = 0, t0 = 0.825, t1 = 0.845] = process.argv.slice(2).map(Number);
const c = carimbar();
console.log(`[diag-saida] ${rotulo(c)} · ${c.ramo} · ${c.quando} · crista-salto ${s} ${i} ${t0} ${t1}`);
const banc = criarBancada(await carregarDadosNode());
const specs = [banc.spec('storm-pegasus-105rf'), banc.spec('meteo-l-drago-lw105lf')] as const;
const r = rastrear(
  { chao: banc.chao, arena: banc.arena, materiais: banc.materiais, specs, comandos: comandosDeLancamento(banc, specs, s), semente: s, tetoSegundos: t1 + 0.01 }
);
let ant = NaN;
for (const t of r.ticks) {
  const e = t.corpos[i]!;
  const tot = e.Et + e.Er + e.Ep;
  if (t.tick >= t0 * 2000 && t.tick <= t1 * 2000) {
    const k = t.contatos.find((x) => x.par === 'ponta' && x.a === i);
    const txt = k
      ? `ponta: prof ${(k.profundidade * 1000).toFixed(3)} mm · n ${
        ((Math.acos(k.normal.y) * 180) / Math.PI).toFixed(0)
      }° (erro ${k.erroNormal.toFixed(0)}°) · ` +
        `vn0 ${k.vn0.toFixed(2)} · baum ${k.baumgarte.toFixed(2)} quique ${k.quique.toFixed(2)} · jn ${(k.jn * 1000).toFixed(2)} · ΔTn ${
          (k.dTn * 1000).toFixed(2)
        } mJ`
      : 'sem ponta';
    console.log(
      `${(t.tick / 2000).toFixed(4)} r ${
        (Math.hypot(e.p.x, e.p.z) * 1000).toFixed(1)
      } vy ${e.vy.toFixed(2)} ΔEtotal ${((tot - ant) * 1000).toFixed(2)} mJ · ${txt}`
    );
  }
  ant = tot;
}
