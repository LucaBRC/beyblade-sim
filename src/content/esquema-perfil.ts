// claude---(pilha-assento)
// Esquema zod do perfil por célula (topo e fundo) que o pipeline grava em data/geometria/<id>.gerado.ts.
import { z } from 'zod';
import type { PerfilGerado } from './formatos-gerados.ts';

/** Bytes de um base64, ou -1 se for inválido. */
function bytesDoBase64(b64: string): number {
  try { return atob(b64).length; } catch { return -1; }
}

const inteiro = z.number().int();
const positivo = z.number().int().positive();

export const esquemaPerfil: z.ZodType<PerfilGerado> = z
  .strictObject({
    passoMm: z.number().positive(),
    i0: inteiro,
    j0: inteiro,
    nx: positivo,
    nz: positivo,
    baseMm: z.number(),
    unidadeMm: z.number().positive(),
    topo: z.string(),
    fundo: z.string(),
  })
  .superRefine((p, ctx) => {
    for (const campo of ['topo', 'fundo'] as const) {
      if (bytesDoBase64(p[campo]) !== p.nx * p.nz * 2) {
        ctx.addIssue({ code: 'custom', path: [campo], message: 'base64 inválido ou com tamanho diferente de nx·nz·2 bytes' });
      }
    }
  });
