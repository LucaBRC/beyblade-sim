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
import { faixa, faixaRpm, fonte } from '../src/content/autoria.ts';

export default {
  lancador: {
    // O padrão é a faixa real do tacômetro laser da WBO; a camada arcade pode passar disso (aumente o max).
    // data/fisica.ts aponta para este valor: a bancada e a batalha continuam lendo `fisica.lancadorRpm`.
    rpmMax: faixaRpm(4000, 5500, fonte('wbo', 'tacômetro laser WBO; pesquisa-codex', 'camada arcade: pode passar da faixa real')),
    // Fração do giro máximo no puxão mais fraco e no mais forte (sem consumidor no sim ainda: só o content compila).
    forcaMin: faixa(0.3, 0.9, fonte('design', 'arcade: puxão mais fraco do lançador', 'padrão 60% (meio da faixa)')),
    forcaMax: faixa(0.8, 1.2, fonte('design', 'arcade: puxão mais forte do lançador', 'padrão 100% (meio da faixa); acima de 1 passa do giro máximo')),
  },
};
