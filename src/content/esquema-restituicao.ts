// claude---(restituicao-rapier)
// Teto da restituição de par (bey × bey, contorno × estádio, ponta × estádio). O nosso solver de contato não
// compensa a gravidade na velocidade-alvo do quique (o Jolt compensa: ContactConstraintManager.cpp @9ef6ce6,
// l. 94–118, force_delta_velocity). Sem a compensação, o alvo e·vn ganha e·g·dt a mais a cada passo apoiado, e
// com e ≥ 0,91 o quique se sustenta ou ganha energia (modelo 1D: e = 0,905 não sustenta, 0,91 sustenta; os
// parâmetros e como reproduzir estão em docs/referencias/tarefa8/LEIA-ME.md). O maior valor hoje em data/ é 0,7.
// Se um dia precisar de mais, implemente a compensação antes de subir o teto.
// Recebe o esquemaValor de esquemas.ts (importar de lá daria ciclo na carga dos módulos).
import { z } from 'zod';
import type { Valor } from './autoria.ts';

/** maior restituição aceita (coeficiente, 1), pela medida ou pelo máximo da faixa */
export const RESTITUICAO_MAXIMA = 0.9;

const virgula = (x: number): string => String(x).replace('.', ',');

export function esquemaRestituicao(valor: z.ZodType<Valor>): z.ZodType<Valor> {
  return valor.superRefine((v, ctx) => {
    const conta = 'si' in v ? v.si : v.max;
    if (conta <= RESTITUICAO_MAXIMA) return;
    const onde = 'si' in v ? 'valor' : 'máximo da faixa';
    ctx.addIssue({
      code: 'custom',
      message: `restituição deve ser ≤ ${
        virgula(RESTITUICAO_MAXIMA)
      }, mas o ${onde} é ${virgula(conta)} (numa faixa quem conta é o máximo; sem compensação da gravidade no solver, e ≥ 0,91 sustenta o quique)`,
    });
  });
}
