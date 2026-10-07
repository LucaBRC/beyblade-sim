// claude---(ux-efeitos)
// A seção "Efeitos visuais" da janela J (grupo "Visual da batalha"): o efeito da batalha (a lista da tecla V, com nome e descrição de cada um) e o
// interruptor da câmera orbital (a tecla O). Os dois valem na hora, ficam salvos pelo Salvar da J e são só desenho (nada da física nem do hash).
// Saiu de em-teste.ts e textos-novos.ts para não crescer o que outras trilhas mexem: cada um só registra a linha daqui. Puro.

import { CHAVE_CAMERA_ORBITAL, CHAVE_EFEITO } from '../../content/efeito-ligado.ts';
import { EFEITOS, INDICE_PADRAO, valorDoIndice } from '../visao/vfx/efeitos-lista.ts';
import type { ItemTeste } from './em-teste.ts';
import type { Texto } from './textos.ts';

export const ITENS_EFEITOS_VISUAIS: readonly ItemTeste[] = [
  {
    id: 'efeito-visual', grupo: 'visual', nome: 'Efeitos visuais (tecla V)', chave: CHAVE_EFEITO, ligar: 1, desligadoEm: 0,
    frase: 'Como a batalha mostra choques, faíscas, ondas e poeira. Escolha um e ele vale na hora; a tecla V na batalha passa por todos, '
      + 'em ordem, e avisa o nome. Salve para ficar.',
    opcoes: EFEITOS.map((e) => ({
      valor: valorDoIndice(e.indice), nome: e.indice === INDICE_PADRAO ? `${e.titulo} (padrão)` : e.titulo, frase: e.descricao,
    })),
    lista: true, // nome + descrição por linha, na ordem do V (em-teste-ui.ts)
  },
  {
    id: 'camera-orbital', grupo: 'visual', nome: 'Câmera orbital (tecla O)', chave: CHAVE_CAMERA_ORBITAL, ligar: 1, desligadoEm: 0,
    frase: 'A câmera dá a volta no estádio sozinha (uma volta a cada ~70 s), segue os beys e se afasta quando eles se afastam. '
      + 'Desligada, fica parada como a de antes. Vale no efeito Impacto (arena); o mouse a pausa por 3 s.',
  },
];

/** o nome e a descrição das duas chaves (o F1 e o Ajuste fino da J leem daqui, pelo textos.ts) */
export const TEXTOS_EFEITOS_VISUAIS: Readonly<Record<string, Texto>> = {
  [CHAVE_EFEITO]: {
    nome: 'Efeito visual da batalha',
    descricao: 'Qual dos efeitos da tecla V a batalha usa. 0 = o padrão (Impacto arena); de 1 em diante, o efeito de mesmo número '
      + 'na lista da seção Efeitos visuais (a ordem do V, sem o padrão). Só desenho.',
  },
  [CHAVE_CAMERA_ORBITAL]: {
    nome: 'Câmera orbital',
    descricao: '1 = a câmera dá a volta no estádio e segue os beys (a tecla O liga e desliga); 0 = câmera parada, como a de antes. Só desenho.',
  },
};
