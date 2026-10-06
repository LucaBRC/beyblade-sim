// claude---(ajustes)
// Busca global e filtros da janela de ajustes, e o agrupamento por aba e por contexto. Puro.
// A busca casa cada palavra (sem acento, sem caixa) com nome, contexto, descrição, chave e arquivo.
import { ABAS } from './abas.ts';
import type { IdAba } from './abas.ts';
import type { Etiqueta, Item } from './itens.ts';

export interface Filtros {
  /** vazio = todas */
  etiquetas: ReadonlySet<Etiqueta>;
  soAlterados: boolean;
  soSalvaveis: boolean;
}
export const SEM_FILTRO: Filtros = { etiquetas: new Set(), soAlterados: false, soSalvaveis: false };

export const normalizar = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const textoDoItem = (i: Item): string => normalizar([i.nome, i.contexto, i.descricao, i.chave, i.arquivoDado, i.arquivoTuning ?? ''].join(' '));

function casaEm(texto: string, consulta: string): boolean {
  return normalizar(consulta).split(/\s+/).filter((t) => t !== '').every((t) => texto.includes(t));
}
export const casa = (item: Item, consulta: string): boolean => casaEm(textoDoItem(item), consulta);

export function passaFiltros(item: Item, f: Filtros, alterado: (chave: string) => boolean): boolean {
  if (f.etiquetas.size > 0 && !f.etiquetas.has(item.etiqueta)) return false;
  if (f.soAlterados && !alterado(item.chave)) return false;
  if (f.soSalvaveis && item.selo !== 'salva') return false;
  return true;
}

export interface GrupoBusca { aba: IdAba; titulo: string; itens: Item[] }

/** Resultado da busca agrupado pela aba de casa, na ordem das abas; só as abas com algum item. */
export function buscar(itens: readonly Item[], consulta: string, f: Filtros, alterado: (chave: string) => boolean): GrupoBusca[] {
  // quem casa pelo nome, contexto ou chave vem antes de quem casa só pela descrição (o "atrito" do raio de giro)
  const direto = (i: Item): number => (casaEm(normalizar(`${i.nome} ${i.contexto} ${i.chave}`), consulta) ? 0 : 1);
  const achados = itens.filter((i) => casa(i, consulta) && passaFiltros(i, f, alterado)).map((i, n) => ({ i, n, d: direto(i) }))
    .sort((a, b) => a.d - b.d || a.n - b.n).map((x) => x.i);
  return ABAS.map((a) => ({ aba: a.id, titulo: a.titulo, itens: achados.filter((i) => i.aba === a.id) })).filter((g) => g.itens.length > 0);
}

/** Os itens de uma aba (o Catálogo cru tem todos), filtrados. */
export function itensDaAba(itens: readonly Item[], aba: IdAba, f: Filtros, alterado: (chave: string) => boolean): Item[] {
  return itens.filter((i) => (aba === 'avancado' || i.aba === aba) && passaFiltros(i, f, alterado));
}

/** Seções da aba: por contexto (bey, ponta, estádio...), na ordem em que aparecem; no Catálogo cru, por bloco. */
export function secoes(
  itens: readonly Item[], porBloco: (i: Item) => string | null = () => null, posicao: (titulo: string) => number = () => 0
): { titulo: string; itens: Item[] }[] {
  const m = new Map<string, Item[]>();
  for (const i of itens) {
    const t = porBloco(i) ?? i.contexto;
    const l = m.get(t) ?? [];
    l.push(i);
    m.set(t, l);
  }
  // as seções com algo para mexer vêm antes das só de leitura (medidas, números crus); dentro de cada lado, a ordem do catálogo
  const lista = [...m].map(([titulo, l]) => ({ titulo, itens: l, mexe: l.some((i) => i.faixa !== null) }));
  // `posicao`: a aba pode puxar uma seção para cima (na Beys e pontas, as pontas antes das alturas da roda)
  const ordenada = [
    ...lista.filter((s) => s.mexe), ...lista.filter((s) => !s.mexe)
  ].map((s, n) => ({ ...s, n })).sort((x, y) => posicao(x.titulo) - posicao(y.titulo) || x.n - y.n);
  return ordenada.map(({ titulo, itens: l }) => ({ titulo, itens: l }));
}

/** Quantos itens cada aba tem (o número ao lado do nome) e quantos estão alterados. */
export function contagens(itens: readonly Item[], alterado: (chave: string) => boolean): Map<IdAba, { total: number; alterados: number }> {
  const m = new Map<IdAba, { total: number; alterados: number }>(ABAS.map((a) => [a.id, { total: 0, alterados: 0 }]));
  for (const i of itens) {
    for (const id of i.aba === 'avancado' ? ['avancado' as const] : [i.aba, 'avancado' as const]) {
      const c = m.get(id)!;
      c.total++;
      if (alterado(i.chave)) c.alterados++;
    }
  }
  return m;
}
