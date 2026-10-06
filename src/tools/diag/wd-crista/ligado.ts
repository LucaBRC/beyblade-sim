// claude---(wd-crista)
// Toggle fisica.contatoBolaExato desligado × ligado no duelo da semente do dono (física pura): maior velocidade do bey, maior ganho em
// 10 ticks, maior penetração da ponta, onde as duas corridas divergem e ticks/s. uso: node ligado.ts [--semente 543457] [--ate 4] [--de 1552 --ate-tick 1560]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { ARCADE_NEUTRO } from '../../../content/compilar-arcade.ts';
import { avancar, criarContexto, novaRodada } from '../../visao/batalha.ts';
import { DT } from '../../../sim/mundo.ts';
import { contatoDaPonta } from '../../../sim/contato-chao.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const opc = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const semente = Number(opc('semente', '543457')), ate = Number(opc('ate', '4')), a = opc('a', 'beat-lynx-th170wd'), b = opc('b', 'big-bang-pegasis-f-d');
const de = Number(opc('de', '1552')), ateTick = Number(opc('ate-tick', '1560'));
const dados = await carregarDadosNode();
const f = (x: number, d = 3) => x.toFixed(d);
console.log(`${rotulo(carimbar())} semente ${semente}, ${a} × ${b}, física pura, até ${ate} s; janela de ticks ${de}–${ateTick}`);
const correr = (ligado: boolean) => {
  dados.tuning['fisica.contatoBolaExato'] = ligado ? 1 : 0;
  const r = novaRodada(criarContexto(dados, 'bb10'), a, b, semente, ARCADE_NEUTRO), ctx = criarContexto(dados, 'bb10'), c = r.mundo.corpos[0]!;
  const vel: number[] = [], pen: number[] = [], bb: boolean[] = [], t0 = performance.now();
  while (r.mundo.tick < ate / DT && !r.resultado) {
    const k = contatoDaPonta(c, r.mundo.chao);
    pen.push(k ? k.profundidade : 0);
    avancar(r, ctx);
    bb.push((r.mundo.ultimoPasso?.coleta.pares.length ?? 0) > 0);
    vel.push(Math.hypot(c.v.x, c.v.y, c.v.z));
  }
  return { vel, pen, bb, ticksPorS: vel.length / ((performance.now() - t0) / 1000), hash: String(r.mundo.tick) + ':' + c.p.x + ',' + c.p.y + ',' + c.p.z };
};
const off = correr(false), on = correr(true);
const max = (xs: number[], i = 0, j = xs.length) => xs.slice(i, j).reduce((m, x) => Math.max(m, x), 0);
// só janelas de 10 ticks sem choque bey × bey (o ganho que sobra vem do chão)
const ganho = (o: { vel: number[]; bb: boolean[] }) => o.vel.reduce(
  (m, x, i) => (i >= 10 && !o.bb.slice(i - 10, i + 1).some(Boolean) ? Math.max(m, x - o.vel[i - 10]!) : m), 0
);
const semBB = (o: { pen: number[]; bb: boolean[] }) => o.pen.map((p, i) => (o.bb[i] || i < 100 ? 0 : p));
for (const [nome, o] of [['desligado', off], ['ligado', on]] as const) {
  console.log(`${nome.padEnd(9)} ticks ${o.vel.length}, v máx ${f(max(o.vel))} m/s (janela ${
    f(max(o.vel, de, ateTick + 1))
  }), ganho máx em 10 ticks sem bey×bey ${f(ganho(o))} m/s, ` +
    `penetração máx (tick ≥ 100, sem bey×bey) ${f(max(semBB(o)) * 1000)} mm (janela ${f(max(o.pen, de, ateTick + 1) * 1000)}), ${f(o.ticksPorS, 0)} ticks/s`);
}
const n = Math.min(off.vel.length, on.vel.length);
let d = 0; while (d < n && off.vel[d] === on.vel[d]) d++;
console.log(`primeira divergência de velocidade: tick ${d < n ? d : 'nenhum'}; posição final igual: ${off.hash === on.hash}`);
