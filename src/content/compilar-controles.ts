// claude---(controles-manuais)
// data/controles.ts → números em SI, no formato que o `game` lê (src/game/controles-tipos.ts: o mesmo desenho, campo a campo).
// Chave do tuning: `controles.<grupo>.<campo>` (data/tuning/controles.ts). Sem o arquivo: null (sem golpes).
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';
import { CAMPOS_CONTROLES, type GrupoControles } from './controles.ts';

export type ControlesCompilados = { readonly [G in GrupoControles]: { readonly [C in (typeof CAMPOS_CONTROLES)[G][number]]: number } };

export function compilarControles(dados: Dados): ControlesCompilados | null {
  const c = dados.controles;
  if (!c) return null;
  const saida: Record<string, Record<string, number>> = {};
  for (const [g, campos] of Object.entries(CAMPOS_CONTROLES)) {
    const grupo = (c as unknown as Record<string, Record<string, Parameters<typeof resolver>[0]>>)[g]!;
    saida[g] = Object.fromEntries(campos.map((k) => [k, resolver(grupo[k]!, `controles.${g}.${k}`, dados.tuning)]));
  }
  return saida as unknown as ControlesCompilados;
}
