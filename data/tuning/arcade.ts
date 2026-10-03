// claude---(arcade-choque)
// Valores de partida dos botões arcade da batalha (data/arcade.ts). Ele escolhe jogando: o painel F1 (?painel=1) salva aqui.
// Em SI; precisam estar dentro das faixas de data/arcade.ts. Sem estas chaves, o meio da faixa.
export default {
  'arcade.choque.forca': 75, // N: entre 50 N (13% de ring out no 1º choque) e 100 N (35%)
  'arcade.giro.ar': 0.6, // o ar gasta 60% do que a física calibrada gasta
  'arcade.giro.ponta': 0.6, // a ponta gasta 60% do giro que gastaria no chão
  'arcade.giro.pancada': 0.6, // de cada perda de giro numa batida, 60% fica e 40% volta
  'arcade.estabilidade.firmeza': 0, // 1/s: claude---(arcade-feel) desligada: com 1,5 a batalha estaciona (3–10 s: 0,001 m/s); 0,5 anda (0,09 m/s) e inclina 6° aos 1 s. Ele escolhe na janela (J)
  'arcade.ponta.tracao': 1, // claude---(arcade-feel) a física: mais tração não acelerou nenhum bey na medida e custa giro
  'arcade.jogo.velocidade': 1.25, // claude---(arcade-feel) 1,25 s de batalha por segundo na tela
};
