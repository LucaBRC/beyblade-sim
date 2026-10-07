// claude---(catalogo)
// Camada arcade: os botões de jogo num lugar só. O sim não conhece este arquivo; o content compila os números para
// BeySpec, Arena e o giro do lançador. Lista de todos os números de data/: docs/parametros.md (gerado, `npm run catalogo`).
// Valor padrão = a física de hoje (os replays não mudam). Mudar um botão aqui muda o jogo; mude também o tuning se
// precisar de um ponto dentro da faixa.
//
// Botões de jogo que MORAM em outro arquivo, marcados `design` (o catálogo os lista na seção "botões de jogo"):
// contato do estádio (data/estadios/bb10.ts), raioGiro das pontas (data/parts/tips/), arFormato (data/fisica.ts).
// A escala do estádio fica em data/estadios/bb10.ts (Medida `dump-3ds`); um botão de escala de jogo exige o esquema
// aceitar faixa `design` nela (pendente).

import lancamento from './_arcade-lancamento.ts';
import corpo from './_arcade-corpo.ts';
import extras from './_arcade-extras.ts';
import tela from './_arcade-tela.ts';
import atributos from './_arcade-atributos.ts';
import v4 from './_arcade-v4.ts'; // claude---(atributos-v4)

export default {
  ...lancamento,
  ...corpo,
  ...extras,
  ...tela,
  ...atributos,
  ...v4, // claude---(atributos-v4)
};
