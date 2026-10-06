// claude---(selecao-c)
// As categorias e a forma dos estádios na seleção do layout C (o medalhão e a lista dos "ver os N estádios"). Puro: só o id.
export type Categoria = 'oficial' | 'dump' | 'ds' | 'acervo' | 'lab' | 'outros';
export const CATEGORIAS: readonly { readonly id: Categoria; readonly nome: string }[] = [
  { id: 'oficial', nome: 'Oficial' }, { id: 'dump', nome: 'Dump' }, { id: 'ds', nome: 'DS' }, { id: 'acervo', nome: 'Acervo' },
  { id: 'lab', nome: 'Lab' }, { id: 'outros', nome: 'Outros' },
];

/** bb10 e as variações dele são o oficial; dump-*, ds-*, estadio-* (os do acervo) e lab-* têm o prefixo; o resto é "outros". */
export function categoriaDoEstadio(id: string): Categoria {
  if (id === 'bb10' || id === 'bb10-liso' || id === 'bb10-sem-bacia') return 'oficial';
  if (id.startsWith('dump-')) return 'dump';
  if (id.startsWith('ds-')) return 'ds';
  if (id.startsWith('estadio-')) return 'acervo';
  if (id.startsWith('lab-')) return 'lab';
  return 'outros';
}

/** O contorno do ícone: hexágono e octógono dos estádios com esse nome; o resto é redondo. */
export const formaDoEstadio = (id: string): 'redondo' | 'hex' | 'oct' => (id.startsWith('hexagono') ? 'hex' : id.includes('octogono') ? 'oct' : 'redondo');

/** claude---(selecao-c-padrao) o nome do estádio na tela (morava em rodape.ts, o rodapé de antes) */
export const nomeDoEstadio = (id: string): string => (
  id === 'bb10' ? 'BB-10 (real)' : id.replace(/^estadio-/, '').replace('padrao', 'padrão')
);

/** "1 DE 23" etc. para o medalhão. */
export const posicaoDoEstadio = (id: string, todos: readonly string[]): string =>
  `${categoriaDoEstadio(id).toUpperCase()} · ${todos.indexOf(id) + 1} DE ${todos.length}`;
