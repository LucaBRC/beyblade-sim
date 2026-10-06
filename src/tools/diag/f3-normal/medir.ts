// claude---(f3-normal)
// Medida leve do achado F3: no BB-10, o desvio entre a normal do chão e o gradiente de altura() (graus; mediana, p95, máx) com
// fisica.normalGradienteExato 0 × 1, e um bey sozinho (tempo até parar ou sair, 1 semente) nas duas variantes.
//   node src/tools/diag/f3-normal/medir.ts [--pontos 600] [--semente 1] [--beys a,b]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, rodarSolo } from '../../bancada/duelo.ts';
import { compilarEstadio } from '../../../content/compilar-estadio.ts';
import { criarChaoGrade } from '../../../sim/chao-grade.ts';
import type { Chao } from '../../../sim/chao.ts';
import type { Dados } from '../../../content/carregar.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const op = (n: string, p: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? (args[i + 1] as string) : p; };
const nPontos = Number(op('pontos', '600')), semente = Number(op('semente', '1'));
const beys = op('beys', 'storm-pegasus-105rf,flame-libra-t125es').split(',');
const base = await carregarDadosNode();
const com = (v: number): Dados => ({ ...base, tuning: { ...base.tuning, 'fisica.normalGradienteExato': v } });
const grau = 180 / Math.PI;

const grade = compilarEstadio('bb10', base);
const E = 1e-7;
/** desvio (rad) entre a normal de `c` e (−hx, 1, −hz)/|…| com o gradiente numérico de altura() */
function desvio(c: Chao, x: number, z: number): number {
  const hx = (c.altura(x + E, z) - c.altura(x - E, z)) / (2 * E), hz = (c.altura(x, z + E) - c.altura(x, z - E)) / (2 * E);
  const l = Math.sqrt(hx * hx + 1 + hz * hz), a = { x: -hx / l, y: 1 / l, z: -hz / l }, n = c.normal(x, z);
  const cx = a.y * n.z - a.z * n.y, cy = a.z * n.x - a.x * n.z, cz = a.x * n.y - a.y * n.x;
  return Math.asin(Math.min(1, Math.sqrt(cx * cx + cy * cy + cz * cz)));
}
// pontos no interior das células, em anel até o raio do estádio (o chão acaba nele), semente fixa (LCG)
let s = 12345;
const sorteio = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
const R = (grade.n - 1) * grade.passo / 2 * 0.95, pts: [number, number][] = [];
while (pts.length < nPontos) {
  const x = (sorteio() * 2 - 1) * R, z = (sorteio() * 2 - 1) * R;
  if (x * x + z * z < R * R) pts.push([x, z]);
}
const q = (v: number[], p: number) => v[Math.floor(p * (v.length - 1))]!;
console.log(rotulo(carimbar()), `BB-10: ${nPontos} pontos, desvio normal × gradiente de altura() (graus)`);
console.log('opção | mediana | p95 | máx | pontos > 45° de face');
for (const o of [0, 1]) {
  const chao = criarChaoGrade(compilarEstadio('bb10', com(o)));
  const d = pts.map(([x, z]) => desvio(chao, x, z) * grau).sort((a, b) => a - b);
  const ingremes = pts.filter(([x, z]) => {
    const hx = (chao.altura(x + E, z) - chao.altura(x - E, z)) / (2 * E), hz = (chao.altura(x, z + E) - chao.altura(x, z - E)) / (2 * E);
    return hx * hx + hz * hz > 1;
  }).length;
  console.log(`${o} | ${q(d, 0.5).toExponential(2)} | ${q(d, 0.95).toExponential(2)} | ${q(d, 1).toExponential(2)} | ${ingremes}`);
}
console.log(`\nbey sozinho, BB-10, semente ${semente}: tempo até parar ou sair (s)`);
console.log('bey | opção 0 | opção 1');
for (const b of beys) {
  const t = [0, 1].map((o) => {
    const r = rodarSolo(criarBancada(com(o)), b, semente);
    return `${(r.ticks * r.mundo.dt).toFixed(2)} (${r.fim?.tipo ?? 'teto'})`;
  });
  console.log(`${b} | ${t[0]} | ${t[1]}`);
}
