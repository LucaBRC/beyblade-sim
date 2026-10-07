// claude---(sfx-bonitos)
// A seção "Sons da batalha" da janela J: o banco de sons (`arcade.som.banco`, 0 = os de hoje, 1 = o banco CC0 da Kenney). Vale na próxima rodada,
// fica salvo pelo Salvar da J e é só som (nada da física nem do hash). Saiu de em-teste.ts e textos-novos.ts para não crescer o que outras trilhas
// mexem: cada um só registra a linha daqui. Puro.

import { CHAVE_BANCO_SOM } from '../../content/banco-som.ts';
import type { GrupoTeste, ItemTeste } from './em-teste.ts';
import type { Texto } from './textos.ts';

export const GRUPO_SOM: GrupoTeste = { id: 'som', titulo: 'Sons da batalha', sub: 'só o som: não muda a física nem o replay; vale na próxima rodada' };

export const ITENS_BANCO_SOM: readonly ItemTeste[] = [
  {
    id: 'banco-som', grupo: 'som', nome: 'Banco de sons', chave: CHAVE_BANCO_SOM, ligar: 1,
    frase: 'Qual conjunto de sons a batalha toca. O banco CC0 tem batida de metal em 4 forças, borracha, parede, lançamento, ring out e parou (2 ou 3 '
      + 'variações de cada), mais o GO e os sons de Espaço, S e V. Precisa de npm run sfx uma vez; os 1,6 MB só baixam quando você liga. '
      + 'O zumbido do giro, o raspão e a música de vitória ficam de fora.',
    opcoes: [
      { valor: 0, nome: 'Os de hoje (padrão)', frase: 'os sons de sempre' },
      { valor: 1, nome: 'Banco CC0 (Kenney)', frase: 'sons livres da Kenney (domínio público) montados em camadas, feitos para impacto de metal' },
    ],
    aviso: 'montado por receita e medido, ainda sem passar pelo seu ouvido; se o Sons do 3DS estiver ligado, ele toca no lugar',
    lista: true, // nome em negrito + frase, um por linha (em-teste-ui.ts); sem isso o nome sairia em minúsculas ("banco cc0 (kenney)")
  },
];

/** o nome e a descrição da chave (o F1 e o Ajuste fino da J leem daqui, pelo textos.ts) */
export const TEXTOS_BANCO_SOM: Readonly<Record<string, Texto>> = {
  [CHAVE_BANCO_SOM]: {
    nome: 'Banco de sons da batalha',
    descricao: '0 = os sons de hoje; 1 = o banco CC0 da Kenney (batidas, parede, lançamento, ring out, parou e os sons de Espaço, S e V), a partir da '
      + 'próxima rodada. Precisa de npm run sfx para gerar os arquivos; sem eles a batalha toca os de hoje. Só som.',
  },
};
