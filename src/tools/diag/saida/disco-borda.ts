// claude---(diag-saida)
// Experimento de diagnóstico, só no processo (não muda src/sim): a ponta plana de tips/disco.ts lê a
// altura e a normal do chão no CENTRO do disco, mas encosta na BORDA, 3 mm ao lado. Num relevo mais
// estreito que o disco (a Tornado Ridge tem 6 mm), profundidade e normal saem de lugares diferentes.
// Esta variante refaz a conta com o plano local no próprio ponto de contato (duas passadas).
// `trocarPontaPlana()` troca o modelo no registro MODELOS (objeto mutável) e devolve como desfazer.

import { v, add, sub, scale, dot, len } from '../../../core/vec3.ts';
import type { Vec3 } from '../../../core/vec3.ts';
import type { Chao } from '../../../sim/chao.ts';
import type { Corpo } from '../../../sim/corpo.ts';
import { eixo } from '../../../sim/corpo.ts';
import { GIRO_PURO } from '../../../sim/contensou.ts';
import { MODELOS } from '../../../sim/tips/index.ts';
import { fracaoCentroPressao } from '../../../sim/tips/disco.ts'; // claude---(ponta-johnson)
import type { TipModel } from '../../../sim/tips/tipo.ts';

function pontoNaBorda(c: Corpo, centro: Vec3, n: Vec3): { ponto: Vec3; borda: Vec3; t: number } {
  const { raio: a } = c.spec.ponta;
  const u = eixo(c);
  const lateral = sub(n, scale(u, dot(n, u)));
  const s = len(lateral);
  const paraBorda = s > 1e-12 ? scale(lateral, -a / s) : scale(lateral, 0);
  const t = fracaoCentroPressao(c.spec.ponta, c.spec.massa, s); // claude---(ponta-johnson) a lei do disco.ts
  return { ponto: add(centro, scale(paraBorda, t)), borda: add(centro, paraBorda), t };
}

export const discoNaBorda: TipModel = {
  contato(c: Corpo, chao: Chao) {
    const { raio: a, raioGiro } = c.spec.ponta;
    const centro = sub(c.p, scale(eixo(c), c.spec.l));
    let n = chao.normal(centro.x, centro.z);
    // como no disco: a profundidade é a da borda mais baixa; o ponto de aplicação mistura centro e borda
    let { ponto, borda, t } = pontoNaBorda(c, centro, n);
    for (let i = 0; i < 2; i++) {
      n = chao.normal(borda.x, borda.z);
      ({ ponto, borda, t } = pontoNaBorda(c, centro, n));
    }
    const noChao = v(borda.x, chao.altura(borda.x, borda.z), borda.z);
    const profundidade = -dot(sub(borda, noChao), n);
    if (profundidade <= 0) return null;
    const raioContato = a * (1 - t) + (raioGiro / GIRO_PURO.uniforme) * t;
    return { ponto, normal: n, profundidade, raioGiro: GIRO_PURO.uniforme * raioContato, raioContato, pressao: 'uniforme' };
  },
};

/** Põe a variante no lugar da ponta plana e da borracha (as duas usam o disco); devolve o desfazer. */
export function trocarPontaPlana(): () => void {
  const antes = { flat: MODELOS.flat, borracha: MODELOS.borracha };
  MODELOS.flat = discoNaBorda;
  MODELOS.borracha = discoNaBorda;
  return () => { MODELOS.flat = antes.flat; MODELOS.borracha = antes.borracha; };
}
