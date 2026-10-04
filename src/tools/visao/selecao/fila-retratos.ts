// claude---(consertos-pequenos)
// A ordem da fila de fotos da seleção: os combos do dono primeiro (são poucos e é o que ele acabou de montar), depois os 46 de fábrica.
// Dentro de cada grupo mantém a ordem de entrada. Puro (sem tela), para o teste da ordem.

/** `ids` sem os que já têm foto (`prontas`), com os `combo-*` na frente. */
export function filaDeRetratos(ids: Iterable<string>, prontas: { has(id: string): boolean }): string[] {
  const combos: string[] = [], fabrica: string[] = [];
  for (const id of ids) {
    if (prontas.has(id)) continue;
    (id.startsWith('combo-') ? combos : fabrica).push(id);
  }
  return [...combos, ...fabrica];
}
