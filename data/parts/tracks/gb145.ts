// claude---(metal-pecas)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'gb145',
  nome: 'Spin Track Gravity Ball 145',
  massa: g(
    4.5,
    fonte(
      'fandom', 'Spin Track - Gravity Ball 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Gravity_Ball_145',
      'Weight=4.5 grams (wikitext pela API, 06-10-2026); Beywiki (Earth_Virgo_GB145BS) também dá 4,5 g, com 2 esferas de metal de 5,0 mm. '
      + 'Verde-limão translúcido (foto Fandom Track_gb145.jpg)'
    )
  ),
  // aproximação: as 2 esferas de aço (1,03 g, de 5,0 mm) rolam para fora com o giro; o sim não tem grau de liberdade interno: o track fica RÍGIDO.
  // Malha de revolução por medidas (pipeline/revolucao/gerar_metal_pecas.py; Beywiki, Earth_Virgo_GB145BS: largura 36,0 máx e 28,5 mín,
  // altura 14,5): anel de r 14,25 a 18,0 mm (y 3,5 a 9,0) e a alma de y 5,5 a 7,0 até o post. O sólido medido tem 4,39 cm³ (STL de
  // 06-10-2026): com 4,5 g a densidade uniforme sai 1,03 g/cm³ (ABS 1,07). Esferas de aço (1,03 g) espalhadas
  // uniformemente (a massa fica uniforme no volume todo, não no anel externo); o modelo ignora a distribuição real, o que muda um pouco I3, I1 e o
  // centro de massa (compilar-bey.ts tira as inércias de m/V)
  geometria: 'tr-gb145',
  altura: mm(14.5, fonte('beywiki', 'Earth_Virgo_GB145BS: http://wiki.worldbeyblade.org/index.php?title=Earth_Virgo_GB145BS', 'Full Height 14,50 mm')),
});
