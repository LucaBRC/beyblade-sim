// claude---(f2b-ligar) esquemas do contato macio em data/fisica.ts (elasticidade e choque de referência).
// Recebe o esquemaValor de esquemas.ts (importar de lá daria ciclo na carga dos módulos).
import { z } from 'zod';
import type { Valor } from './autoria.ts';
import type { ContatoMacio, Elasticidade } from './tipos.ts';
import type { Material } from '../sim/bey-spec.ts';

export function esquemasMacio(valor: z.ZodType<Valor>) {
  const elasticidade: z.ZodType<Elasticidade> = z.strictObject({ E: valor, nu: valor });
  const elasticidades: z.ZodType<Readonly<Record<Material, Elasticidade>>> = z.strictObject(
    { metal: elasticidade, plastico: elasticidade, borracha: elasticidade }
  );
  // claude---(f2b-ligar) ligado
  const contatoMacio: z.ZodType<ContatoMacio> = z.strictObject({ ligado: z.boolean(), vReferencia: valor, massaReferencia: valor, raioBorracha: valor });
  return { elasticidade: elasticidades.optional(), contatoMacio: contatoMacio.optional() };
}
