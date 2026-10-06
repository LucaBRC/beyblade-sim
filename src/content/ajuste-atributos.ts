// claude---(arcade-regras)
// O ajuste do dono sobre os atributos medidos (spec do modo Arcade: "painel fácil para mexer em ATK/DEF/STA de cada bey
// e voltar ao medido"). Estrutura pura, serializável em JSON; quem guarda (localStorage, exportar/importar) é a UI (T4).
// Por bey e por atributo: `{ mult: x }` multiplica o medido, `{ valor: x }` troca por x. Ausente = o medido.
// O efetivo fica preso em [limiteMin, limiteMax] (data/arcade.ts, atributos.limiteMin/Max); o que sai vai no replay.
import { z } from 'zod';
import type { AtributosArcade } from '../regras/arcade.ts';

export type AjusteUm = { readonly mult: number } | { readonly valor: number };
export type AjusteBey = Partial<Record<keyof AtributosArcade, AjusteUm>>;
/** id do bey → ajuste */
export type AjusteAtributos = Readonly<Record<string, AjusteBey>>;

const ATRIBUTOS = ['atk', 'def', 'sta'] as const;
const finito = z.number().refine(Number.isFinite, 'tem de ser finito');
// claude---(atributos-v3) zero é nota válida; os limites abaixo validam cada modelo
const esquemaUm = z.union([z.strictObject({ mult: finito.refine((x) => x > 0, 'mult tem de ser > 0') }), z.strictObject({ valor: finito })]);
const esquemaAjuste = z.record(z.string(), z.strictObject({ atk: esquemaUm.optional(), def: esquemaUm.optional(), sta: esquemaUm.optional() }));

export interface Limites { readonly limiteMin: number; readonly limiteMax: number }

/**
 * Valida o que veio do JSON (importado ou do localStorage): forma, números finitos e > 0, `valor` dentro de [min, max]
 * e, se `beys` vier, só ids que existem. Devolve o ajuste ou a lista de erros (`bey.atributo: motivo`); nunca lança.
 */
export function validarAjuste(
  json: unknown, lim: Limites, beys?: ReadonlySet<string>
): { ajuste: AjusteAtributos; erros: [] } | { ajuste: null; erros: string[] } {
  const r = esquemaAjuste.safeParse(json);
  if (!r.success) return { ajuste: null, erros: r.error.issues.map((i) => `${i.path.join('.') || '(raiz)'}: ${i.message}`) };
  const erros: string[] = [];
  for (const [id, aj] of Object.entries(r.data)) {
    if (beys && !beys.has(id)) erros.push(`${id}: bey não existe`);
    for (const k of ATRIBUTOS) {
      const u = aj[k];
      if (u && 'valor' in u && (u.valor < lim.limiteMin || u.valor > lim.limiteMax)) erros.push(
        `${id}.${k}: valor ${u.valor} fora de [${lim.limiteMin}, ${lim.limiteMax}]`
      );
    }
  }
  return erros.length ? { ajuste: null, erros } : { ajuste: r.data as AjusteAtributos, erros: [] };
}

/** O efetivo: o medido com o ajuste do bey por cima, preso em [min, max]. Sem ajuste, o medido (também preso). */
export function mesclarAjuste(medido: AtributosArcade, ajuste: AjusteBey | undefined, lim: Limites): AtributosArcade {
  const um = (k: keyof AtributosArcade): number => {
    const u = ajuste?.[k], x = !u ? medido[k] : 'mult' in u ? medido[k] * u.mult : u.valor;
    return Math.min(lim.limiteMax, Math.max(lim.limiteMin, x));
  };
  return { atk: um('atk'), def: um('def'), sta: um('sta') };
}

/** Para a UI: exportar (texto JSON estável, ids em ordem) e importar (texto → validado). */
export const exportarAjuste = (a: AjusteAtributos): string => JSON.stringify(Object.fromEntries(Object.keys(a).sort().map((k) => [k, a[k]])), null, 2);
export function importarAjuste(texto: string, lim: Limites, beys?: ReadonlySet<string>): ReturnType<typeof validarAjuste> {
  let json: unknown;
  try { json = JSON.parse(texto); } catch (e) { return { ajuste: null, erros: [`JSON inválido: ${(e as Error).message}`] }; }
  return validarAjuste(json, lim, beys);
}
