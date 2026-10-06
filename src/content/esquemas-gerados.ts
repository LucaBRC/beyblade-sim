// claude---(a1-colunas)
// Esquemas dos formatos gerados pelo pipeline (geometria, contorno, alturas); saíram de esquemas.ts pelo limite de 200 linhas.
import { z } from 'zod';
import type { AlturasGeradas, ContornoGerado, Geometria } from './formatos-gerados.ts';
import { esquemaPerfil } from './esquema-perfil.ts'; // claude---(pilha-assento)

const texto = z.string().min(1);

// Formatos gerados pelo pipeline (leves: tipos e limites básicos).
const finito = z.number();
export const esquemaGeometria: z.ZodType<Geometria> = z
  .strictObject({
    id: texto,
    origem: texto,
    volume: z.number().positive(),
    centro: z.strictObject({ x: finito, y: finito, z: finito }),
    inerciaPorDensidade: z.strictObject({
      xx: finito, yy: finito, zz: finito, xy: finito, yz: finito, xz: finito,
    }),
    yMin: finito,
    yMax: finito,
    raioMax: z.number().nonnegative(),
    // claude---(massa-aberta)
    metodo: z.enum(['divergencia', 'voxel']).optional(),
    passoMm: z.number().positive().optional(),
    malhaHash: texto.optional(),
    perfil: esquemaPerfil.optional(), // claude---(pilha-assento)
  })
  .refine((g) => g.yMin <= g.yMax, { message: 'yMin deve ser menor ou igual a yMax', path: ['yMax'] });

const faixaContorno = z.strictObject({ y0: finito, y1: finito, raios: z.array(z.number().nonnegative()) })
  .refine((f) => f.y0 < f.y1, { message: 'y0 deve ser menor que y1', path: ['y1'] });

export const esquemaContorno: z.ZodType<ContornoGerado> = z
  .strictObject({
    id: texto,
    origem: texto,
    n: z.number().int().min(8),
    faixas: z.array(faixaContorno).min(1),
    borracha: z.array(faixaContorno).min(1).optional(),
  })
  .superRefine((c, ctx) => {
    const confere = (campo: 'faixas' | 'borracha', lista: ContornoGerado['faixas']): void => {
      lista.forEach((f, i) => {
        if (f.raios.length !== c.n) {
          ctx.addIssue({ code: 'custom', path: [campo, i, 'raios'], message: `raios deve ter n = ${c.n} valores (tem ${f.raios.length})` });
        }
      });
    };
    confere('faixas', c.faixas);
    if (c.borracha) {
      confere('borracha', c.borracha);
      if (c.borracha.length !== c.faixas.length) {
        ctx.addIssue({ code: 'custom', path: ['borracha'], message: 'borracha deve ter o mesmo número de faixas que faixas' });
      }
    }
  });

/** Bytes de um base64, ou -1 se for inválido. */
function bytesDoBase64(b64: string): number {
  try { return atob(b64).length; } catch { return -1; }
}

export const esquemaAlturas: z.ZodType<AlturasGeradas> = z
  .strictObject({
    id: texto,
    origem: texto,
    n: z.number().int().positive(),
    passoMm: z.number().positive(),
    origemMm: finito,
    unidadeMm: z.number().positive(),
    sigmaMm: z.number().nonnegative(),
    malhas: z.array(texto),
    // claude---(soleira-ajuste)
    base64: texto, soleira: z.strictObject({ assadaMm: finito, unidade: z.number().positive(), indices: texto, valores: texto }).optional(),
  })
  .refine((a) => bytesDoBase64(a.base64) === a.n * a.n * 2, {
    message: 'base64 inválido ou com tamanho diferente de n·n·2 bytes',
    path: ['base64'],
  });
