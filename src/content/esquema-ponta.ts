// claude---(sistema-4d) esquema do contato da ponta (forma, raio, atrito...), da troca pelo giro, das variantes e do fundo 4D.
// Recebe os esquemas de esquemas.ts (importar de lá daria ciclo na carga dos módulos).
import { z } from 'zod';
import type { Medida, Valor } from './autoria.ts';
import type { ContatoDaPonta } from './tipos.ts';

/** claude---(ray-striker) a ponta composta da CS (ver ContatoDaPonta.composta) */
const esquemaComposta = (valor: z.ZodType<Valor>) => z.strictObject({
  atritoApice: valor, raioGiroApice: valor,
  anel: z.strictObject({ raio: valor, folga: valor, atrito: valor, raioGiro: valor, correcaoMaxima: valor }),
});

export const FORMAS_PONTA = ['flat', 'borracha', 'bola', 'afiada'] as const;

/** Os campos do contato (sem a peça) e a troca, que é outro contato (recursivo: a troca pode trocar de novo). */
export function esquemaContatoPonta(valor: z.ZodType<Valor>): z.ZodType<ContatoDaPonta> {
  const contato: z.ZodType<ContatoDaPonta> = z.lazy(() => z.strictObject({
    forma: z.enum(FORMAS_PONTA),
    raio: valor,
    atrito: valor,
    raioGiro: valor,
    estabilidadeLivre: valor.optional(), // claude---(tirar-ponta-solta)
    troca: z.strictObject({ abaixoDe: valor, ponta: contato }).optional(),
    composta: esquemaComposta(valor).optional(), // claude---(ray-striker)
  }));
  return contato;
}

/** A peça ponta: os campos de peça, o contato, as variantes e o marcador de fundo 4D. */
export function esquemaPonta<P extends z.ZodRawShape>(
  pecaBase: P, valor: z.ZodType<Valor>, medidaPositiva: (nome: string) => z.ZodType<Medida>,
) {
  const contato = esquemaContatoPonta(valor);
  return z.strictObject({
    ...pecaBase,
    forma: z.enum(FORMAS_PONTA),
    raio: valor,
    atrito: valor,
    raioGiro: valor,
    estabilidadeLivre: valor.optional(), // claude---(tirar-ponta-solta)
    troca: z.strictObject({ abaixoDe: valor, ponta: contato }).optional(),
    composta: esquemaComposta(valor).optional(), // claude---(ray-striker)
    fundo4d: z.strictObject({ contornoAcimaDe: medidaPositiva('contornoAcimaDe') }).optional(),
    variantes: z.record(z.string().min(1), contato).optional(),
  });
}
