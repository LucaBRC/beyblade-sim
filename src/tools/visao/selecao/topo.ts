// claude---(selecao-teclas)
// O topo da seleção (layout C, a única tela): a dica de teclas (só Tab, Enter e Esc; as teclas 1–9 e Shift+1–9 saíram a pedido do dono em 06-10-2026) e o
// botão ⚙ que abre a janela J pelo mesmo caminho da tecla J (`abrirJanelaArcade`, em canal-arcade-tipos.ts).
import { abrirJanelaArcade } from '../canal-arcade-tipos.ts';
import { el } from './dom.ts';

// claude---(variacoes-grade) a parte do V (`.dica-v`) some em Soltas, onde a tecla não abre nada
export const DICA_TECLAS = '<kbd>Tab</kbd> compara 1P × 2P · <kbd>Enter</kbd> lança · <kbd>/</kbd> busca<br>'
  + '<span class="dica-v"><kbd>V</kbd> variações · </span><kbd>Esc</kbd> volta';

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
