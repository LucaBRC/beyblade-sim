// claude---(restituicao-rapier)
// Teto da restituição de par (bey × bey, contorno × estádio, ponta × estádio). O nosso solver de contato não
// compensa a gravidade na velocidade-alvo do quique (o Jolt compensa: ContactConstraintManager.cpp @9ef6ce6,
// l. 94–118, force_delta_velocity). Sem a compensação, o alvo e·vn ganha e·g·dt a mais a cada passo apoiado, e
// com e ≥ 0,91 o quique se sustenta ou ganha energia (simulação 1D, rascunho quica.mjs). O maior valor hoje em
// data/ é 0,6. Se um dia precisar de mais, implemente a compensação antes de subir o teto.
// Recebe o esquemaValor de esquemas.ts (importar de lá daria ciclo na carga dos módulos).
import { z } from 'zod';
import type { Valor } from './autoria.ts';

/** maior restituição aceita (coeficiente, 1), pela medida ou pelo máximo da faixa */
export const RESTITUICAO_MAXIMA = 0.9;

export function esquemaRestituicao(valor: z.ZodType<Valor>): z.ZodType<Valor> {
  return valor.refine((v) => ('si' in v ? v.si : v.max) <= RESTITUICAO_MAXIMA, {
    message: `restituição deve ser ≤ ${RESTITUICAO_MAXIMA} (sem compensação da gravidade no solver, e ≥ 0,91 sustenta o quique)`,
  });
}
