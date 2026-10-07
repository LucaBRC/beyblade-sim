// claude---(sistema-4d) esquema dos modos de um bey (data/beys/<id>.ts → modos). Recebe o esquemaValor de esquemas.ts
// (importar de lá daria ciclo na carga dos módulos). Ids repetidos são erro aqui; a variante da ponta, em referencias-bey.ts.
import { z } from 'zod';
import type { Valor } from './autoria.ts';
import type { ModoBey } from './tipos.ts';

export function esquemaModos(valor: z.ZodType<Valor>) {
  const modo: z.ZodType<ModoBey> = z.strictObject({
    id: z.string().regex(/^[a-z0-9-]+$/, 'id do modo: minúsculas, dígitos e hífen'),
    nome: z.string().min(1),
    descricao: z.string().min(1).optional(), // claude---(modos-ui)
    ponta: z.string().min(1).optional(),
    sentido: z.enum(['direita', 'esquerda']).optional(),
    frameLivre: valor.optional(),
    giroDaRoda: valor.optional(), // claude---(integra-stl)
    geometriaDaRoda: z.string().min(1).optional(), // claude---(modos-assets)
    // claude---(modos-motor) a clear wheel e o track em outra pose, a altura do track e a restrição de par
    geometriaDaClear: z.string().min(1).optional(),
    giroDaClear: valor.optional(),
    geometriaDoTrack: z.string().min(1).optional(),
    alturaDoTrack: valor.optional(),
    soComRoda: z.string().min(1).optional(),
  });
  return z.array(modo).min(1)
    .refine((ms) => new Set(ms.map((m) => m.id)).size === ms.length, { message: 'ids de modo repetidos' })
    .optional();
}
