// claude---(modos-motor) As peças de um bey no modo: a roda, a clear wheel e o track com a malha do modo (mesma peça e mesma massa, outra forma) e a
// subida que a altura do track dá à roda. Saiu de compilar-bey.ts; o compilarBey monta a pilha com as peças de fábrica e só depois troca a malha.
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';
import type { Geometria } from './formatos-gerados.ts';
import type { ModoBey, Track } from './tipos.ts';

/** Uma peça e a malha dela (a de fábrica ou a do modo). */
export interface PecaComMalha<T> { readonly p: T; readonly geo: Geometria }

/** A peça com a malha `geometria` do modo no lugar da de fábrica (a massa é a da peça); sem `geometria`, a própria peça. Malha que não existe é erro. */
export function malhaDoModo<T extends { geometria: string }>(
  peca: PecaComMalha<T>, geometria: string | undefined, dados: Pick<Dados, 'geometrias'>, onde: string,
): PecaComMalha<T> {
  if (geometria === undefined) return peca;
  const geo = dados.geometrias.get(geometria);
  if (!geo) throw new Error(`${onde}: geometria '${geometria}' não existe`);
  return { p: { ...peca.p, geometria }, geo };
}

/** Quanto o modo sobe a roda sobre a ponta (m): a altura do track no modo menos a de fábrica. Zero sem `alturaDoTrack`. */
export function subidaDoTrack(beyId: string, m: ModoBey | null, track: Track | undefined, tuning: Record<string, number>): number {
  if (m?.alturaDoTrack === undefined) return 0;
  if (!track) throw new Error(`bey '${beyId}', modo '${m.id}': alturaDoTrack num bey sem track`);
  return resolver(m.alturaDoTrack, `${beyId}.modos.${m.id}.alturaDoTrack`, tuning) - track.altura.si;
}
