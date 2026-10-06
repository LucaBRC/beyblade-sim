// claude---(preset-realista)
// Presets da batalha: um jogo de valores dos botões arcade, escolhido na janela J (Arcade · Realista · Física pura) ou
// na tecla B. Só a batalha aplica (src/content/presets-arcade.ts); a bancada, a calibração e os replays não leem isto.
// `tuning`: chave → valor em SI, por cima de data/tuning/ (dentro das faixas de data/arcade.ts). `sem`: os grupos de
// data/arcade.ts que o preset desliga (ficam null nas regras, como em SEM_ARCADE).
import { fonte } from '../src/content/autoria.ts';

export default {
  realista: {
    nome: 'Realista',
    // pedido dele em 03-10-2026: "daquele jeito estava bem realista"; é o arcade de antes do merge arcade-regras
    fonte: fonte(
      'design', 'git show f80447b:data/tuning/arcade.ts', 'o arcade antes do modo Arcade (pedido dele em 03-10-2026: "daquele jeito estava bem realista")'
    ),
    tuning: {
      'arcade.choque.forca': 75, // N
      'arcade.giro.ar': 0.6,
      'arcade.giro.ponta': 0.6,
      'arcade.giro.pancada': 0.6,
      'arcade.estabilidade.firmeza': 0, // 1/s: desligada
      'arcade.estabilidade.amortecimento': 0, // 1/s: claude---(firmeza-eixo) não existia em f80447b (o Realista é o de antes, com o cambaleio de antes)
      'arcade.ponta.tracao': 1,
      'arcade.jogo.velocidade': 1, // claude---(padroes-dono) 1× também no Realista
    },
    // o modo Arcade (hp, dano, atração, atributos) não existia em f80447b (git show f80447b:data/arcade.ts)
    // claude---(ima-centro) imaCentro claude---(arcade-status) status: o Realista não tem o modelo dos status
    sem: ['vida', 'dano', 'atracao', 'imaCentro', 'status', 'atributos'],
  },
};
