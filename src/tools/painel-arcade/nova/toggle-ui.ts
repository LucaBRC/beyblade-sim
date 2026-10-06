// claude---(janela-j)
// A linha "J nova (B + C + Dev)" do Em teste da J de hoje, no molde das outras (interruptor, nome e frase). Não é chave do catálogo: é o toggle
// de tela (toggle.ts), então fica fora de EM_TESTE e não passa pelo canal da batalha. Marcar leva a janela à J nova na hora.
import { guardaDoNavegador } from '../../visao/preset-guardado.ts';
import { comDica } from '../dica.ts';
import { el } from '../dom.ts';
import { janelaNovaLigada, trocarJanela } from './toggle.ts';

export const TITULO_JANELA_NOVA = 'J nova (B + C + Dev)';
export const FRASE_JANELA_NOVA = 'Troca esta janela pela J nova: o painel fino com as intenções (Mais ring-out, Lutas mais longas...), '
  + 'o gráfico de cada ajuste, "Seu ajuste agora" e a aba Dev com o catálogo inteiro do F1. Desligado, a J é a de hoje.';
export const AVISO_JANELA_NOVA = 'Para voltar: menu do perfil da J nova > "Voltar à J de hoje".';

/** Põe a seção "Janela J" no fim de `raiz` (o Em teste da J de hoje). */
export function linhaJanelaNova(raiz: HTMLElement): void {
  const secao = el('section', 'teste-grupo'), titulo = el('h3', '', 'Janela J');
  titulo.append(el('span', 'sub', 'só a tela da J; não muda a física nem o replay'));
  const bloco = el('div', 'teste-bloco'), linha = comDica(el('label', 'teste'), FRASE_JANELA_NOVA, `${TITULO_JANELA_NOVA} · visao.janelaJ.nova`);
  const texto = el('div', 'teste-texto'), topo = el('div', 'topo'), estado = el('span', 'teste-estado'), chave = el('input', 'interruptor');
  chave.type = 'checkbox';
  chave.checked = janelaNovaLigada();
  estado.textContent = chave.checked ? 'LIGADO' : 'desligado';
  topo.append(el('b', 'nome', TITULO_JANELA_NOVA), estado);
  texto.append(topo, el('p', 'muda', FRASE_JANELA_NOVA), el('p', 'aviso-plano', AVISO_JANELA_NOVA));
  chave.addEventListener('change', () => trocarJanela(guardaDoNavegador(), chave.checked, (url) => location.assign(url)));
  linha.append(chave, texto);
  bloco.append(linha);
  secao.append(titulo, bloco);
  raiz.append(secao);
}
