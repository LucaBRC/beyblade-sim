// claude---(modos-malhas)
// Qual glb mostra o modo escolhido: o modo com malha própria (a roda em outra pose, `geometriaDaRoda`, ou girada no eixo, `giroDaRoda`) tem o
// public/modelos/<bey>--<modo>.glb (pipeline/modelos-modos.ts); os outros (só ponta, só sentido, frame solto) usam o glb de fábrica.
// Quando os campos de clear wheel e track chegarem (trilha modos-motor), entram em `TEM_MALHA`.
import type { Dados } from '../../content/carregar.ts';
import type { ModoBey } from '../../content/tipos.ts';

const TEM_MALHA = (m: ModoBey): boolean => m.geometriaDaRoda !== undefined || m.giroDaRoda !== undefined;

/** O nome do glb do modo (sem a pasta e a extensão), ou null: sem modo, modo sem malha própria, ou bey/modo que não existe. */
export function modeloDoModo(dados: Pick<Dados, 'beys'>, id: string | undefined, modo: string | null | undefined): string | null {
  if (id === undefined || modo === null || modo === undefined) return null;
  const m = dados.beys.get(id)?.modos?.find((x) => x.id === modo);
  return m && TEM_MALHA(m) ? `${id}--${m.id}` : null;
}

/** claude---(modos-malhas) o nome de todo glb de modo (`<bey>--<modo>`, cada modo com TEM_MALHA): o pacote exige cada um (electron/recursos.mjs) */
export const glbsDosModos = (dados: Pick<Dados, 'beys'>): string[] =>
  [...dados.beys].flatMap(([id, b]) => (b.modos ?? []).filter(TEM_MALHA).map((m) => `${id}--${m.id}`)).sort();

/** O glb do modo de cada lado (o do K na batalha, ou o gravado no replay). */
export const modelosDosLados = (
  dados: Pick<Dados, 'beys'>, ids: readonly (string | undefined)[], modos: readonly (string | null | undefined)[] | undefined,
): [string | null, string | null] => [modeloDoModo(dados, ids[0], modos?.[0]), modeloDoModo(dados, ids[1], modos?.[1])];
