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

export function casa(item: Item, consulta: string): boolean {
  const termos = normalizar(consulta).split(/\s+/).filter((t) => t !== '');
  if (termos.length === 0) return true;
  const texto = textoDoItem(item);
  return termos.every((t) => texto.includes(t));
}

export function passaFiltros(item: Item, f: Filtros, alterado: (chave: string) => boolean): boolean {
  if (f.etiquetas.size > 0 && !f.etiquetas.has(item.etiqueta)) return false;
  if (f.soAlterados && !alterado(item.chave)) return false;
  if (f.soSalvaveis && item.selo !== 'salva') return false;
  return true;
}

export interface GrupoBusca { aba: IdAba; titulo: string; itens: Item[] }

/** Resultado da busca agrupado pela aba de casa, na ordem das abas; só as abas com algum item. */
export function buscar(itens: readonly Item[], consulta: string, f: Filtros, alterado: (chave: string) => boolean): GrupoBusca[] {
  const achados = itens.filter((i) => casa(i, consulta) && passaFiltros(i, f, alterado));
  return ABAS.map((a) => ({ aba: a.id, titulo: a.titulo, itens: achados.filter((i) => i.aba === a.id) })).filter((g) => g.itens.length > 0);
}

/** Os itens de uma aba (o Catálogo cru tem todos), filtrados. */
export function itensDaAba(itens: readonly Item[], aba: IdAba, f: Filtros, alterado: (chave: string) => boolean): Item[] {
  return itens.filter((i) => (aba === 'avancado' || i.aba === aba) && passaFiltros(i, f, alterado));
}

/** Seções da aba: por contexto (bey, ponta, estádio...), na ordem em que aparecem; no Catálogo cru, por bloco. */
export function secoes(itens: readonly Item[], porBloco: (i: Item) => string | null = () => null): { titulo: string; itens: Item[] }[] {
  const m = new Map<string, Item[]>();
  for (const i of itens) {
    const t = porBloco(i) ?? i.contexto;
    const l = m.get(t) ?? [];
    l.push(i);
    m.set(t, l);
  }
  return [...m].map(([titulo, l]) => ({ titulo, itens: l }));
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
