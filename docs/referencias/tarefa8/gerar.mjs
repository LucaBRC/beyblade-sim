import { rapier2x2, bruto } from './ref.mjs';
const m = 0.04, I1 = 6e-6;
const K = (x1, x2) => [[1/m + x1*x1/I1, 1/m + x1*x2/I1], [1/m + x1*x2/I1, 1/m + x2*x2/I1]];
const casos = [
  ['ambos ativos (K bem condicionada)', 0.01, -0.01, [-1, -1]],
  ['ambos ativos, assimétrico', 0.01, -0.02, [-1, -2]],
  ['só o ponto 0', 0.01, 0.02, [-1, -1]],
  ['só o ponto 1', 0.02, 0.01, [-1, -1]],
  ['nenhum (os dois separando)', 0.01, -0.01, [0.5, 0.1]],
];
const out = [];
for (const [nome, x1, x2, c] of casos) {
  const k = K(x1, x2), r = rapier2x2(k, c), b = bruto(k, c);
  if (b.length !== 1 || b[0].x.some((t,i)=>Math.abs(t-r.x[i])>1e-15)) throw new Error('divergiu ' + nome);
  console.log(`{ nome: '${nome}', x: [${x1}, ${x2}], c: [${c}], esperado: [${r.x.map(t => t.toPrecision(17)).join(', ')}], caso: ${r.caso} },`);
}
