// claude---(sim-roda-chao)
// Contato do contorno do bey (roda, clear wheel, track) com o chão: raspa no fundo e bate na parede.
// Só os círculos do casco do perfil podem tocar um plano. Em cada um: 32 amostras acham a região
// mais funda (inclusive a parede, que a normal do centro não vê); depois o ponto do círculo mais
// oposto à normal local refina, para o contato não pular de amostra em amostra com o giro.

import { v, add, sub, scale, dot, len, cross, norm } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import { rotate, conj } from '../core/quat.ts';
import { atan2, cos, sen } from '../core/trig/index.ts'; // claude---(troca-trig) trig própria
import type { FaixaContorno, Material } from './bey-spec.ts';
import type { Chao } from './chao.ts';
import type { Corpo } from './corpo.ts';
import { eixo } from './corpo.ts';
import { cascoDoPerfil, materialNoAngulo } from './contorno.ts';

const AMOSTRAS = 32;
const REFINOS = 3;
const COS = Array.from({ length: AMOSTRAS }, (_, k) => cos((2 * Math.PI * k) / AMOSTRAS));
const SEN = Array.from({ length: AMOSTRAS }, (_, k) => sen((2 * Math.PI * k) / AMOSTRAS));

export interface ContatoRoda {
  /** ponto do bey mais fundo no chão, mundo */
  readonly ponto: Vec3;
  /** normal do chão ali, para cima */
  readonly normal: Vec3;
  /** penetração ao longo da normal (> 0), m */
  readonly profundidade: number;
  /** material do bey no ponto */
  readonly material: Material;
}

/** Penetração do ponto p no chão, ao longo da normal local (plano local). */
function penetracao(chao: Chao, p: Vec3): number {
  return (chao.altura(p.x, p.z) - p.y) * chao.normal(p.x, p.z).y;
}

export function contatoRodaChao(c: Corpo, chao: Chao): ContatoRoda | null {
  const u = eixo(c);
  const ex = rotate(c.q, v(1, 0, 0));
  const ez = rotate(c.q, v(0, 0, 1));
  let melhor: { ponto: Vec3; profundidade: number; faixa: FaixaContorno } | null = null;
  for (const circulo of cascoDoPerfil(c.spec)) {
    const centro = add(c.p, scale(u, circulo.y - c.spec.l));
    const R = circulo.raio;
    let fundo = -Infinity, kFundo = 0;
    for (let k = 0; k < AMOSTRAS; k++) {
      const p = add(centro, add(scale(ex, R * (COS[k] as number)), scale(ez, R * (SEN[k] as number))));
      const d = penetracao(chao, p);
      if (d > fundo) { fundo = d; kFundo = k; }
    }
    let ponto = add(centro, add(scale(ex, R * (COS[kFundo] as number)), scale(ez, R * (SEN[kFundo] as number))));
    // refino: o ponto do círculo mais oposto à normal do chão ali; no chão curvo a normal muda com o
    // ponto, então repete enquanto aprofunda // claude---(roda-chao-tangencia)
    for (let it = 0; it < REFINOS; it++) {
      const n = chao.normal(ponto.x, ponto.z);
      const lateral = sub(n, scale(u, dot(n, u)));
      const s = len(lateral);
      if (s <= 1e-9) break;
      const refinado = sub(centro, scale(lateral, R / s));
      const d = penetracao(chao, refinado);
      if (d < fundo) break;
      fundo = d; ponto = refinado;
    }
    if (fundo > 0 && (!melhor || fundo > melhor.profundidade)) melhor = { ponto, profundidade: fundo, faixa: circulo.faixa };
  }
  if (!melhor) return null;
  const b = rotate(conj(c.q), sub(melhor.ponto, c.p));
  // claude---(roda-chao-tangencia) a borda é um círculo: no ponto de tangência a normal do chão é
  // perpendicular à tangente da borda. Tira da normal o que sobrou nessa direção (amostra, chão em
  // degrau), senão a velocidade da borda girando entra na normal e o raspão vira um coice falso.
  const tangente = cross(u, sub(melhor.ponto, c.p));
  const t = len(tangente);
  let normal = chao.normal(melhor.ponto.x, melhor.ponto.z);
  if (t > 1e-12) normal = norm(sub(normal, scale(tangente, dot(normal, tangente) / (t * t))));
  return {
    ponto: melhor.ponto,
    normal,
    profundidade: melhor.profundidade,
    material: materialNoAngulo(melhor.faixa, atan2(b.z, b.x)),
  };
}
