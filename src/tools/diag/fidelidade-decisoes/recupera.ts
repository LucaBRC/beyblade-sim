// claude---(fidelidade-decisoes)
// Comportamento 12: o lançamento do teste (do centro, 15° de inclinação, parado, perturbado pela semente) para a WB e a ES, com a
// inclinação do eixo (com a vertical e com a normal do chão), a nutação (ângulo entre o eixo e L), o raio e o giro a cada --cada s.
// --rg K e --mu K multiplicam o raioGiro e o atrito da ponta (só em memória): a ponta de esfera deveria se erguer sozinha (Jellett).
// A firmeza do arcade NÃO age nelas (senLimite = 1 na bola e na afiada: arcade-estabilidade.ts).
// --plano: chão plano, sem arena (a ponta de esfera sozinha com o atrito, sem tigela nem crista).
//   node src/tools/diag/fidelidade-decisoes/recupera.ts [--plano] [--semente 1] [--teto 30] [--cada 3] [--rg K] [--mu K] [--beys a,b]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada } from '../../bancada/duelo.ts';
import { criarChaoPlano } from '../../../sim/chao.ts';
import { perturbar } from '../../bancada/lancamentos.ts';
import { criarPrng } from '../../../core/prng.ts';
import { criarMundo, enfileirar, passo, DT, inclinacao } from '../../../sim/mundo.ts';
import { eixo, giro } from '../../../sim/corpo.ts';
import { dot } from '../../../core/vec3.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const op = (n: string, p: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const [semente, teto, cada, krg, kmu] = [
  Number(op('semente', '1')), Number(op('teto', '30')), Number(op('cada', '3')), Number(op('rg', '1')), Number(op('mu', '1'))
];
const beys = op('beys', 'rock-leone-145wb,flame-libra-t125es').split(',');
const banc = criarBancada(await carregarDadosNode());
const grau = Math.PI / 180;
console.log(rotulo(carimbar()), `semente ${semente}, ${teto} s${krg !== 1 || kmu !== 1 ? `, raioGiro × ${krg}, atrito × ${kmu}` : ''}`);
for (const id of beys) {
  const dado = banc.spec(id), spec = { ...dado, ponta: { ...dado.ponta, raioGiro: dado.ponta.raioGiro * krg, atrito: dado.ponta.atrito * kmu } };
  const m = criarMundo(
    {
      chao: args.includes('--plano') ? criarChaoPlano(0) : banc.chao, beys: [spec], semente, materiais: banc.materiais,
      ...(args.includes('--plano') ? {} : { arena: banc.arena })
    }
  );
  const base = { x: 0, z: 0, inclinacao: 15 * grau, direcao: 0, velocidade: 0, omega: banc.omegaLancador, alturaQueda: 0.01 };
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: perturbar(base, criarPrng(semente)) });
  console.log(
    `\n${id}: ponta ${spec.ponta.forma}, raio ${(spec.ponta.raio * 1e3).toFixed(2)} mm, raioGiro ${
      (spec.ponta.raioGiro * 1e3).toFixed(3)
    } mm, l ${(spec.l * 1e3).toFixed(1)} mm, I1/I3 ${(spec.I1 / spec.I3).toFixed(3)}`
  );
  console.log('t (s) | r (mm) | inclinação c/ vertical | c/ normal | nutação | giro (rad/s)');
  while (m.tick * DT < teto) {
    passo(m);
    if (m.tick % Math.round(cada / DT)) continue;
    const c = m.corpos[0]!;
    if (!c.ativo) { console.log(`${(m.tick * DT).toFixed(0)} | parou`); break; }
    const u = eixo(c), nL = Math.hypot(c.L.x, c.L.y, c.L.z), n = m.chao.normal(c.p.x, c.p.z);
    const ang = (a: number) => (Math.acos(Math.min(1, a)) / grau).toFixed(1);
    console.log(
      `${(m.tick * DT).toFixed(0)} | ${
        (Math.sqrt(c.p.x ** 2 + c.p.z ** 2) * 1e3).toFixed(0)
      } | ${(inclinacao(c) / grau).toFixed(1)}° | ${ang(dot(u, n))}° | ${ang(Math.abs(dot(u, c.L)) / (nL || 1))}° | ${giro(c).toFixed(0)}`
    );
  }
}
