// claude---(hash-mesa-fila)
// Índice da fila de comandos por tick. O passo só pergunta "o que é deste tick?": filtrar a fila inteira a cada tick custava
// O(n) (1,8 ms por tick com 100 mil comandos futuros). Aqui cada tick tem a sua lista, na ordem de entrada (a mesma ordem
// que o filtro dava), e o passo consome só a do tick. A fila em si continua sendo o registro (o replay a copia).
// O índice mora fora do Mundo (WeakMap pela fila). Quem mexe na fila por fora (splice, push) é percebido pelo tamanho:
// o índice se refaz uma vez. Só inteiros e Map: nada de ponto flutuante.
import type { Comando } from './comandos.ts';

interface Indice { readonly porTick: Map<number, Comando[]>; contados: number }
const indices = new WeakMap<readonly Comando[], Indice>();

const refazer = (fila: readonly Comando[]): Indice => {
  const porTick = new Map<number, Comando[]>();
  for (const c of fila) { const l = porTick.get(c.tick); if (l) l.push(c); else porTick.set(c.tick, [c]); }
  const novo = { porTick, contados: fila.length };
  indices.set(fila, novo);
  return novo;
};

/** Põe na fila (o registro) e no índice. */
export function entrarNaFila(fila: Comando[], c: Comando): void {
  const ix = indices.get(fila);
  fila.push(c);
  if (!ix) return;
  if (ix.contados !== fila.length - 1) { indices.delete(fila); return; } // defasado (mexeram na fila por fora): o próximo passo o refaz
  const l = ix.porTick.get(c.tick);
  if (l) l.push(c); else ix.porTick.set(c.tick, [c]);
  ix.contados++;
}

/** Os comandos do tick, na ordem de entrada; tira-os do índice (o tick não volta). */
export function comandosDoTick(fila: Comando[], tick: number): readonly Comando[] {
  let ix = indices.get(fila);
  if (!ix || ix.contados !== fila.length) ix = refazer(fila);
  const l = ix.porTick.get(tick);
  if (!l) return [];
  ix.porTick.delete(tick);
  return l;
}
