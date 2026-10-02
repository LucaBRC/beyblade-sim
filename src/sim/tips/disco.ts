// claude---(sim-pontas)
// Ponta plana: disco de raio a no fundo da ponta, perpendicular ao eixo (F, RF, LF).
// Em pé sobre o chão, apoia o disco inteiro: o ponto é o centro e o atrito de giro é o do disco
// cheio, (2/3)·a. Inclinado além do ângulo de transição, apoia na borda: o ponto vai para a borda
// do lado mais baixo e o atrito de giro cai para o raioGiro de borda. É a borda fora do eixo que,
// com o giro, empurra o bey e gera a trajetória em flor. Entre os dois, mistura linear.

import { v, add, sub, scale, dot, len } from '../../core/vec3.ts';
import type { TipModel } from './tipo.ts';
import { eixo } from '../corpo.ts';
import { GIRO_PURO } from '../contensou.ts';

export const disco: TipModel = {
  contato(c, chao) {
    const { raio: a, raioGiro, anguloTransicao } = c.spec.ponta;
    const u = eixo(c);
    const centro = sub(c.p, scale(u, c.spec.l));
    const n = chao.normal(centro.x, centro.z);
    const lateral = sub(n, scale(u, dot(n, u)));
    const s = len(lateral); // seno da inclinação do eixo em relação à normal
    const paraBorda = s > 1e-12 ? scale(lateral, -a / s) : scale(lateral, 0);
    const noChao = v(centro.x, chao.altura(centro.x, centro.z), centro.z);
    const profundidade = -dot(sub(add(centro, paraBorda), noChao), n);
    if (profundidade <= 0) return null;
    const t = Math.min(1, s / Math.sin(anguloTransicao));
    // claude---(contensou) pressão uniforme; na borda, o contato equivalente tem a = raioGiro/(2/3)
    const raioContato = a * (1 - t) + (raioGiro / GIRO_PURO.uniforme) * t;
    return {
      ponto: add(centro, scale(paraBorda, t)),
      normal: n,
      profundidade,
      raioGiro: GIRO_PURO.uniforme * raioContato,
      raioContato,
      pressao: 'uniforme',
    };
  },
};
