// claude---(leva-thingiverse)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';

export default metalWheel({
  id: 'khaosx',
  nome: 'Fusion Wheel Khaos X (roda do jogo de PSP, sem página na Fandom nem na Beywiki)',
  // aproximação: não há peso publicado nem página da roda ("Khaos X" não existe na Fandom nem na Beywiki; o luanste a tirou do jogo de PSP). Pelo volume da
  // malha (5,529 cm³) × 6,6 g/cm³ de
  // zamak (a densidade das rodas de zinco do jogo) = 36,5 g, dentro dos 29 a 47 g das rodas de metal do jogo
  massa: g(
    36.5,
    fonte(
      'stl', 'volume da malha (acervo/modelagem/fisica/thingiverse/mw-khaosx--metal.stl): 5,529 cm³ × 6,6 g/cm³ (zamak)',
      'aproximação: sem peso publicado; a roda de zamak do jogo pesa de 29 a 47 g'
    )
  ),
  geometria: 'mw-khaosx',
});
