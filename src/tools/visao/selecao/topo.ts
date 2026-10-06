// claude---(selecao-teclas)
// O topo da seleção, comum às duas telas: a dica de teclas (só Tab, Enter e Esc; as teclas 1–9 e Shift+1–9 saíram a pedido do dono em 06-10-2026) e o
// botão ⚙ que abre a janela J pelo mesmo caminho da tecla J (`abrirJanelaArcade`, em canal-arcade-tipos.ts).
import { abrirJanelaArcade } from '../canal-arcade-tipos.ts';
import { el } from './dom.ts';

export const DICA_TECLAS = '<kbd>Tab</kbd> compara 1P × 2P · <kbd>Enter</kbd> lança · <kbd>Esc</kbd> volta';
/** A tela C acrescenta a busca e as variações, funções próprias dela. */
export const DICA_TECLAS_C =
  '<kbd>Tab</kbd> compara 1P × 2P · <kbd>Enter</kbd> lança · <kbd>/</kbd> busca<br><kbd>V</kbd> variações · <kbd>Esc</kbd> volta';

/** O botão ⚙ (canto superior direito do topo): abre a janela J como a tecla J. `abrir` só muda nos testes. */
export function botaoConfiguracoes(abrir: () => void = abrirJanelaArcade): HTMLButtonElement {
  const b = el('button', 'cfg', '⚙');
  b.type = 'button';
  b.title = 'Configurações (J)';
  b.tabIndex = -1; // Enter e Espaço lançam a partida: um botão com o foco os repetiria como clique
  b.addEventListener('mousedown', (e) => e.preventDefault()); // o clique não tira o foco da página (nem do campo de busca da C)
  b.addEventListener('click', () => { abrir(); b.blur(); });
  return b;
}
