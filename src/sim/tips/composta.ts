// claude---(ray-striker)
// Ponta composta da CS (Coat Sharp): ápice de plástico (a esfera de tips/bola.ts) e um anel de borracha, o círculo de raio r a `folga` h acima do fundo
// da ponta. Um contato por corpo, sem estado (nada novo no Corpo nem no hash): vale o mais fundo dos dois; empate, o ápice. O ângulo em que o anel
// passa a tocar sai da geometria (r·senθ = R(1 − cosθ) + h·cosθ, ~12,7° com 2,73 / 0,6 / 0,75 mm), sem ângulo no código.
// O ponto mais baixo do anel é a projeção de −n (normal do chão no ápice) no plano do anel; a profundidade é medida no plano local do ápice.
// Só + − × ÷ e sqrt (regra 7).
import { v, add, sub, dot, scale } from '../../core/vec3.ts';
import { rotate } from '../../core/quat.ts';
import type { PontaSpec } from '../bey-spec.ts';
import type { Chao } from '../chao.ts';
import { GIRO_PURO } from '../contensou.ts';
import type { Corpo } from '../corpo.ts';
import type { ContatoPonta } from './tipo.ts';

/** abaixo disto (senθ) o corpo está vertical: a direção "mais baixa" do anel não existe e o anel, a `folga` acima, não toca */
const EPS_VERTICAL = 1e-7;

export function contatoComposto(apice: ContatoPonta | null, c: Corpo, chao: Chao, anel: NonNullable<PontaSpec['anel']>): ContatoPonta | null {
  const u = rotate(c.q, v(0, 1, 0));
  const fundo = add(c.p, rotate(c.q, v(0, -c.spec.l, 0)));
  const n0 = apice ? apice.normal : chao.normal(fundo.x, fundo.z);
  const w = sub(scale(u, dot(n0, u)), n0); // −n projetado no plano do anel
  const w2 = dot(w, w);
  if (!(w2 > EPS_VERTICAL * EPS_VERTICAL)) return apice;
  const ponto = add(add(fundo, scale(u, anel.folga)), scale(w, anel.raio / Math.sqrt(w2)));
  // o chão do anel é o plano local do ápice (como a esfera de bola.ts): a normal do ápice, pelo ponto do chão sob o fundo. A grade a 2,7 mm
  // do ápice tem relevo (cristas do BB-10): a normal e a altura dali davam um anel a 57° que o solver não via fechar (energia na troca)
  const piso = v(fundo.x, chao.altura(fundo.x, fundo.z), fundo.z);
  const profundidade = -dot(sub(ponto, piso), n0);
  if (!(profundidade > 0) || (apice !== null && !(profundidade > apice.profundidade))) return apice;
  return {
    ponto, normal: n0, profundidade, raioGiro: anel.raioGiro, raioContato: anel.raioGiro / GIRO_PURO.uniforme, pressao: 'uniforme', atrito: anel.atrito,
    correcaoMaxima: anel.correcaoMaxima,
  };
}
