// claude---(janela-j)
// A busca única do mockup B: uma caixa só que mistura intenções, ajustes e itens do Em teste, sem acento nem maiúscula ("ring out" acha
// "ring-out"), e o texto achado destacado. Puro: a tela só esconde o que não casa e põe o destaque (busca-ui.ts).
import { INTENCOES } from './intencoes.ts';
import type { Intencao } from './intencoes.ts';

/** Minúsculas, sem acento, "ring out" = "ring-out", espaços juntos. */
export function normalizar(t: string): string {
  return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ring out/g, 'ring-out').replace(/\s+/g, ' ').trim();
}

/** O texto casa com a busca? Todas as palavras da busca precisam estar nele (em qualquer ordem); busca vazia casa tudo. */
export function casa(busca: string, texto: string): boolean {
  const t = normalizar(texto);
  return normalizar(busca).split(' ').filter(Boolean).every((p) => t.includes(p));
}

export interface Trecho { readonly texto: string; readonly achado: boolean }

/** O texto em trechos, com as palavras da busca marcadas como `achado` (para o `<mark>`). Mesmo tamanho: a normalização de acento não muda o
 * comprimento (NFD + remoção de marcas), mas "ring out" → "ring-out" sim, então a busca por esse par também tenta o texto como está. */
export function destacar(texto: string, busca: string): Trecho[] {
  const palavras = normalizar(busca).split(' ').filter(Boolean);
  if (palavras.length === 0) return [{ texto, achado: false }];
  const base = texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const marcado = new Array<boolean>(texto.length).fill(false);
  if (base.length === texto.length) {
    for (const p of palavras) {
      for (let i = base.indexOf(p); i >= 0; i = base.indexOf(p, i + 1)) for (let j = i; j < i + p.length; j++) marcado[j] = true;
    }
  }
  const trechos: { texto: string; achado: boolean }[] = [];
  for (let i = 0; i < texto.length; i++) {
    const ult = trechos[trechos.length - 1];
    if (ult && ult.achado === marcado[i]) ult.texto += texto[i]!;
    else trechos.push({ texto: texto[i]!, achado: marcado[i]! });
  }
  return trechos;
}

/** O texto em que a busca olha numa intenção: nome, frase e sinônimos. */
export const textoDaIntencao = (i: Intencao): string => `${i.nome} ${i.frase} ${i.tags ?? ''}`;

/** As intenções que casam com a busca (busca vazia: todas). */
export const intencoesQueCasam = (busca: string): Intencao[] => INTENCOES.filter((i) => casa(busca, textoDaIntencao(i)));

/** Sinônimos que o texto do item não tem (o mockup B: "Ímã do centro" aparece em "ring-out"), por chave. */
export const SINONIMOS: Readonly<Record<string, string>> = {
  'arcade.imaCentro.ligado': 'ring-out borda parede', 'arcade.estabilidade.firmeza': 'ring-out', 'arcade.choque.soPrimeiro': 'ring-out choque',
  'arcade.giro.parede': 'parede', 'arcade.choque.forca': 'ring-out',
};
