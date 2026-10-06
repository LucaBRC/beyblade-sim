// claude---(metal-pecas)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'ch120',
  nome: 'Spin Track Change Height 120',
  massa: g(
    2.7,
    fonte(
      'fandom', 'Spin Track - Change Height 120: https://beyblade.fandom.com/wiki/Spin_Track_-_Change_Height_120',
      'Weight=2.7 grams (wikitext pela API, 06-10-2026); Beywiki (Dark_Cancer_CH120SF) também dá 2,7 g. Vermelho translúcido (foto Fandom CH120.jpg)'
    )
  ),
  // aproximação: o CH120 tem duas peças e dois modos (120 e 145: puxa e gira a parte do meio, entre uma rodada e outra). O jogo usa o modo 120,
  // numa peça só e rígida: malha de revolução por medidas (pipeline/revolucao/gerar_metal_pecas.py; Beywiki, Dark_Cancer_CH120SF: largura 27,3
  // e 23,0, altura 12,0 a 14,5, mecanismo 5,0): base de r 13,65 (a largura máxima, y 3,5 a 5,5) e anel de r 11,5 (a mínima, até y 8,0).
  // O perfil por raio é o dos tracks reais (pino, barriga em y 3,5, tubo e anel do post até 12,0). O sólido medido tem 2,29 cm³ (STL de
  // 06-10-2026): com 2,7 g a densidade uniforme sai 1,18 g/cm³ (ABS 1,07; teto do teste 1,6). O sim só enxerga forma, altura e massa
  geometria: 'tr-ch120',
  altura: mm(
    12.0,
    fonte(
      'beywiki', 'Dark_Cancer_CH120SF: http://wiki.worldbeyblade.org/index.php?title=Dark_Cancer_CH120SF',
      'Height 12,0 to 14,5 mm; usado o modo 120 (12,0)'
    )
  ),
});
