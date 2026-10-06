// claude---(bacia-bb10)
// Perfil radial do BB-10 compilado (altura média e declive médio por raio, nos 360°) e o pior declive radial.
// uso: node src/tools/diag/bacia/perfil.ts
import { compilarEstadio } from '../../../content/compilar-estadio.ts';
import { criarChaoGrade } from '../../../sim/chao-grade.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts';

const dados = await carregarDadosNode();
const chao = criarChaoGrade(compilarEstadio('bb10', dados));
const N = 360, alt = (x: number, z: number): number => chao.altura(x, z);
for (let rmm = 0; rmm <= 160; rmm += 10) {
  let h = 0, dmed = 0, dmin = Infinity;
  for (let k = 0; k < N; k++) {
    const a = (2 * Math.PI * k) / N, c = Math.cos(a), s = Math.sin(a), r = rmm / 1000;
    h += alt(r * c, r * s);
    const d = (alt((r + 0.001) * c, (r + 0.001) * s) - alt(Math.max(r - 0.001, 0) * c, Math.max(r - 0.001, 0) * s)) / (r > 0 ? 0.002 : 0.001);
    dmed += d; dmin = Math.min(dmin, d);
  }
  console.log(
    `r ${String(rmm).padStart(3)} mm  h ${(h / N * 1000).toFixed(3)} mm  declive médio ${
      (Math.atan(dmed / N) * 180 / Math.PI).toFixed(2)
    }°  mín ${(Math.atan(dmin) * 180 / Math.PI).toFixed(2)}°`
  );
}
