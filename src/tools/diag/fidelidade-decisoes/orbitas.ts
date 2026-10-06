// claude---(fidelidade-decisoes)
// Comportamento 10b: no 1º choque de Pegasus × L-Drago, os sentidos orbitais (sinal de p × v no plano) são opostos em ≥ 70%?
// O teste usa as 50 primeiras sementes (limite 35/50). Aqui as primeiras N (padrão 200), cortando a corrida no 1º choque
// (~1 s simulado por semente), com o intervalo de Wilson de 95% e a contagem em janelas de 50.
//   node src/tools/diag/fidelidade-decisoes/orbitas.ts [--sementes 200]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, rodarDuelo } from '../../bancada/duelo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const i = process.argv.indexOf('--sementes'), N = i >= 0 ? Number(process.argv[i + 1]) : 200;
const banc = criarBancada(await carregarDadosNode());
const opostos: boolean[] = [];
let semChoque = 0;
for (let s = 1; s <= N; s++) {
  let par: [number, number] | null = null;
  try {
    rodarDuelo(banc, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', s, { tetoSegundos: 60, aoPasso: (m, fatos) => {
      if (!fatos.some((f) => f.tipo === 'choque')) return;
      const o = (k: number) => { const c = m.corpos[k]!; return Math.sign(c.p.z * c.v.x - c.p.x * c.v.z); };
      par = [o(0), o(1)];
      throw new Error('primeiro');
    } });
  } catch (e) { if ((e as Error).message !== 'primeiro') throw e; }
  if (par) opostos.push((par as [number, number])[0] * (par as [number, number])[1] < 0); else semChoque++;
}
const wilson = (k: number, n: number) => {
  const z = 1.96, p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), a = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n));
  return [(c - a) / d, (c + a) / d];
};
console.log(rotulo(carimbar()), `Pegasus × L-Drago, ${N} sementes, 1º choque: ${opostos.length} duelos com choque, ${semChoque} sem`);
for (let a = 0; a < opostos.length; a += 50) {
  const j = opostos.slice(a, a + 50), k = j.filter(Boolean).length;
  console.log(`  sementes ${a + 1}–${a + j.length}: ${k}/${j.length} = ${(100 * k / j.length).toFixed(0)}%`);
}
const k = opostos.filter(Boolean).length, [lo, hi] = wilson(k, opostos.length);
console.log(`todas: ${k}/${opostos.length} = ${(100 * k / opostos.length).toFixed(1)}% (Wilson 95%: ${(100 * lo!).toFixed(0)}–${(100 * hi!).toFixed(0)}%)`);
const k50 = opostos.slice(0, 50).filter(Boolean).length, [l5, h5] = wilson(k50, 50);
console.log(
  `50 primeiras (as do teste): ${k50}/50 = ${(2 * k50).toFixed(0)}% (Wilson 95%: ${(100 * l5!).toFixed(0)}–${(100 * h5!).toFixed(0)}%); o limite de 70% = 35/50`
);
