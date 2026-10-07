// claude---(modos-ui)
// A linha de modos do painel de um jogador (layout C): o rótulo da tecla (K no 1P, Shift+K no 2P), um chip por modo e, no title de cada chip, a descrição
// (o que muda na peça e o efeito declarado). O painel não tem altura para mais uma linha de texto (282 / 350 / 394 do layout), então a descrição fica no title.
// Puro: só texto HTML, sem DOM.
import type { Ficha } from '../ficha.ts';

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** "Modos: A · B · C" com os nomes ('' se o bey não tem modos) */
export const linhaDeModos = (f: Ficha): string => (f.modos.length === 0 ? '' : `Modos: ${f.modos.join(' · ')}`);

/** A tecla que troca o modo do lado: K no 1P (vermelho), Shift+K no 2P (azul). */
export const teclaDoModo = (lado: 0 | 1): string => (lado === 0 ? 'K' : 'Shift+K');

/** A linha de chips clicáveis (`data-modo` = índice) do bey `f` no lado `lado`, com o modo `ativo` marcado; '' sem modos. */
export function htmlModos(f: Ficha, lado: 0 | 1, ativo: number): string {
  if (f.modos.length === 0) return '';
  const chip = (nome: string, i: number): string => {
    const texto = f.descricoesDosModos?.[i] ?? '';
    return `<div data-modo="${i}" class="${i === ativo ? 'on' : ''}"${texto === '' ? '' : ` title="${esc(texto)}"`}>${esc(nome)}</div>`;
  };
  const dica = `${linhaDeModos(f)}. ${teclaDoModo(lado)} troca o modo (${lado === 0 ? 'Shift+K, o do 2P' : 'K, o do 1P'}).`;
  return `<div class="sc-modos" title="${esc(dica)}"><span class="mk">${teclaDoModo(lado)}</span>${f.modos.map(chip).join('')}</div>`;
}
