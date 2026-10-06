// claude---(balanceamento-diag)
// Rastro de um duelo do Arcade (BB-10, como o confrontos): a cada 1 s, o giro (rpm), a inclinação (°) e a distância ao centro (mm) de cada
// bey, os choques (nº e impulso somado, N·s) e o fim. Serve para ver QUEM perde giro e por quê (choque, ponta ou ar).
//   node src/tools/diag/balanceamento/rastro.ts <bey-a> <bey-b> [semente=7919] [todos|-] [chave=valor,...]   ("todos": ATK = DEF = STA = 1)
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { arcadeDoPresetNome, contexto, TETO_S } from '../confrontos/duelo.ts';
import { avancar, novaRodada } from '../../visao/batalha.ts';
import { DT } from '../../../sim/mundo.ts';
import { eixo, giro } from '../../../sim/corpo.ts';

const [a, b, sem, neutro] = [process.argv[2]!, process.argv[3]!, Number(process.argv[4] ?? 7919), process.argv[5]];
const base = await carregarDadosNode(), extras = process.argv[6],
dados = {
  ...base, tuning: { ...base.tuning, ...(extras ? Object.fromEntries(extras.split(',').map((kv) => [kv.split('=')[0]!, Number(kv.split('=')[1])])) : {}) }
};
const ctx = contexto(dados), arcade = arcadeDoPresetNome(dados, 'arcade');
const ajuste = neutro === 'todos' ? Object.fromEntries([a, b].map((id) => [id, { atk: { valor: 1 }, def: { valor: 1 }, sta: { valor: 1 } }])) : undefined;
const r = novaRodada(ctx, a, b, sem, arcade, [], ajuste), RPM = 60 / (2 * Math.PI), por = Math.round(1 / DT);
console.log(`| t s | giro ${a} | giro ${b} | incl.° A | incl.° B | r mm A | r mm B | choques | Σ impulso N·s |`);
console.log('|---|---|---|---|---|---|---|---|---|');
let n = 0, J = 0;
while (!r.resultado && r.mundo.tick < TETO_S / DT) {
  for (const c of avancar(r, ctx)) { n++; J += c.impulso; }
  if (r.mundo.tick % por === 0) {
    const [A, B] = r.mundo.corpos, inc = (c: typeof A): number => Math.acos(Math.min(1, Math.max(-1, eixo(c!).y))) * 57.2958,
    rad = (c: typeof A): number => Math.sqrt(c!.p.x ** 2 + c!.p.z ** 2) * 1000;
    console.log(
      `| ${r.mundo.tick / por} | ${
        (giro(A!) * RPM).toFixed(0)
      } | ${(giro(B!) * RPM).toFixed(0)} | ${inc(A).toFixed(1)} | ${inc(B).toFixed(1)} | ${rad(A).toFixed(0)} | ${rad(B).toFixed(0)} | ${n} | ${J.toFixed(3)} |`
    );
    n = 0; J = 0;
  }
}
console.log(
  `\nfim: ${
    r.resultado ? `${r.resultado.finalizacao}, vencedor ${
      r.resultado.vencedor === null ? '—' : r.resultado.vencedor === 0 ? a : b
    }, ${(r.resultado.tick * DT).toFixed(1)} s` : 'teto'
  }`
);
