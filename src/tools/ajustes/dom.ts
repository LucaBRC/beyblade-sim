// claude---(ajustes)
// Ajudantes de DOM da janela de ajustes: criar elemento, etiqueta, selo e o texto copiável.
import { TEXTO_SELO } from './itens.ts';
import type { Item } from './itens.ts';

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', texto?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

export function filhos(pai: HTMLElement, ...nos: (Node | string | null | undefined | false)[]): HTMLElement {
  for (const n of nos) if (n) pai.append(n);
  return pai;
}

export const etiqueta = (i: Pick<Item, 'etiqueta'>): HTMLSpanElement => el('span', `tag t-${i.etiqueta}`, i.etiqueta);

export function selo(i: Pick<Item, 'selo'>): HTMLSpanElement {
  const s = el('span', `selo ${i.selo}`, TEXTO_SELO[i.selo]);
  s.title = {
    salva: 'tem linha em data/tuning/: o Salvar no disco grava ali',
    'nao-salvavel': 'sem arquivo de tuning: vale até recarregar, ou vai num perfil (data/tuning/perfis/)',
    fixo: 'medida publicada, número cru ou faixa sem folga: só leitura',
    'sem-efeito': 'nada no sim lê este número hoje',
  }[i.selo];
  return s;
}

/** Texto que copia ao clicar (chave e arquivo). */
export function copiavel(texto: string, aviso: (t: string) => void): HTMLSpanElement {
  const s = el('span', 'copia', texto);
  s.title = 'clique para copiar';
  s.addEventListener('click', () => {
    void navigator.clipboard?.writeText(texto).then(() => aviso(`copiado: ${texto}`), () => aviso('o navegador não deixou copiar'));
  });
  return s;
}

/** Botão simples com dica. */
export function botao(texto: string, acao: () => void, cls = 'btn', dica?: string): HTMLButtonElement {
  const b = el('button', cls, texto);
  b.type = 'button';
  if (dica) b.title = dica;
  b.addEventListener('click', acao);
  return b;
}
