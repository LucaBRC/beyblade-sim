// claude---(wd-crista)
// Contato exato esfera × relevo: o ponto S do relevo mais próximo do centro c. Varredura grossa numa grade de passo R/N dentro do
// disco de raio R em volta de c (inclui o ponto sob o centro: chão plano dá o mesmo contato do plano local), depois busca em
// cruz com o passo caindo pela metade até R·PASSO_MIN. Tudo fixo (determinístico), só + − × ÷ e sqrt.
// Penetração = R − |c − S|; normal = (c − S)/|c − S|. A busca devolve o mínimo global da varredura, não um mínimo local.
import { v } from '../../core/vec3.ts';
import type { Vec3 } from '../../core/vec3.ts';
import type { Chao } from '../chao.ts';

export interface ContatoExato { readonly profundidade: number; readonly normal: Vec3 }

const N = 6; // a grade grossa tem 2N+1 pontos por lado (passo R/6, ~1,4 mm na WD: o topo da crista tem menos que isso)
const PASSO_MIN = 1e-4; // a busca em cruz para quando o passo cai abaixo de R·PASSO_MIN (erro da normal ~1e-4 rad)
const FOLGA = 0.008; // acima disto sobre o relevo a esfera não encosta em nada (margem de 8 mm > relevo local; a mesma do diag)

/** null: a esfera (centro c, raio R) não encosta; senão a penetração (> 0) e a normal unitária (do ponto de contato ao centro). */
export function contatoBolaExato(chao: Chao, c: Vec3, R: number): ContatoExato | null {
  if (c.y - chao.altura(c.x, c.z) > R + FOLGA) return null;
  let melhor = Infinity, bx = c.x, bz = c.z;
  const tenta = (x: number, z: number): boolean => {
    const dx = x - c.x, dy = chao.altura(x, z) - c.y, dz = z - c.z, d2 = dx * dx + dy * dy + dz * dz;
    if (!(d2 < melhor)) return false;
    melhor = d2; bx = x; bz = z;
    return true;
  };
  const passo0 = R / N;
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) if (i * i + j * j <= N * N) tenta(c.x + i * passo0, c.z + j * passo0);
  for (let passo = passo0 / 2, voltas = 0; passo >= R * PASSO_MIN && voltas < 64; voltas++) {
    const x = bx, z = bz;
    const mexeu = tenta(x + passo, z) || tenta(x - passo, z) || tenta(x, z + passo) || tenta(x, z - passo)
      || tenta(x + passo, z + passo) || tenta(x - passo, z - passo) || tenta(x + passo, z - passo) || tenta(x - passo, z + passo);
    if (!mexeu) passo = passo / 2;
  }
  const d = Math.sqrt(melhor);
  if (!(d < R)) return null;
  if (!(d > 0)) return { profundidade: R, normal: chao.normal(c.x, c.z) };
  return { profundidade: R - d, normal: v((c.x - bx) / d, (c.y - chao.altura(bx, bz)) / d, (c.z - bz) / d) };
}
