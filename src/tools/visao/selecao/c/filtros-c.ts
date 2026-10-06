// claude---(selecao-c)
// Os filtros da grade do layout C (tipo, giro, 4D, modos, meus combos) e a busca por nome. Puro: só ids e fichas, sem DOM.
import type { TipoBey } from '../../../../content/tipos.ts';
import type { Ficha } from '../ficha.ts';

export interface FiltroC {
  readonly tipo: TipoBey | 'todos';
  readonly giro: 'direita' | 'esquerda' | null;
  readonly quatroD: boolean;
  readonly modos: boolean;
  readonly combos: boolean;
  readonly busca: string;
}

export const FILTRO_C_INICIAL: FiltroC = { tipo: 'todos', giro: null, quatroD: false, modos: false, combos: false, busca: '' };

/** Minúsculas e sem acento, para a busca achar "equilibrio" em "Equilíbrio" e "fenix" em "Fênix". */
export const semAcento = (t: string): string => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Bey do dono, montado na Oficina (id `combo-*`). */
export const ehComboDoDono = (id: string): boolean => id.startsWith('combo-');

/** Todas as palavras da busca aparecem no nome ou no código do bey (ordem livre); busca vazia passa todos. */
export function passaNaBusca(f: Ficha, busca: string): boolean {
  const palavras = semAcento(busca).split(/\s+/).filter(Boolean);
  const alvo = semAcento(`${f.nome} ${f.combo}`);
  return palavras.every((p) => alvo.includes(p));
}

export function passaNoFiltro(f: Ficha, c: FiltroC): boolean {
  return (c.tipo === 'todos' || f.tipo === c.tipo) && (c.giro === null || f.sentido === c.giro) && (!c.quatroD || f.quatroD)
    && (!c.modos || f.modos.length > 0) && (!c.combos || ehComboDoDono(f.id)) && passaNaBusca(f, c.busca);
}

/** Os ids que passam, na ordem recebida (a ordem alfabética dos ids). claude---(selecao-teclas) */
export const filtrarBeys = (ids: readonly string[], fichas: ReadonlyMap<string, Ficha>, c: FiltroC): string[] =>
  ids.filter((id) => { const f = fichas.get(id); return f !== undefined && passaNoFiltro(f, c); });

/** Os números que aparecem nos botões (sem olhar a busca nem os outros filtros: é o elenco inteiro). */
export function contagens(ids: readonly string[], fichas: ReadonlyMap<string, Ficha>): Readonly<Record<string, number>> {
  const n = { todos: 0, ataque: 0, defesa: 0, stamina: 0, equilibrio: 0, direita: 0, esquerda: 0, quatroD: 0, modos: 0, combos: 0 };
  for (const id of ids) {
    const f = fichas.get(id);
    if (!f) continue;
    n.todos++; n[f.tipo]++; n[f.sentido]++;
    if (f.quatroD) n.quatroD++;
    if (f.modos.length > 0) n.modos++;
    if (ehComboDoDono(id)) n.combos++;
  }
  return n;
}
