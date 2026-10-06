// claude---(metal-pecas)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'df105',
  nome: 'Spin Track Down Force 105',
  massa: g(
    1.3,
    fonte(
      'fandom', 'Spin Track - Down Force 105: https://beyblade.fandom.com/wiki/Spin_Track_-_Down_Force_105',
      'Weight=1.3 grams (wikitext pela API, 06-10-2026); a Beywiki não dá o peso. Azul-ciano translúcido (foto Fandom Track_df105_img.jpg)'
    )
  ),
  // aproximação: sem malha nem medida (Fandom e Beywiki não dão altura nem largura). Malha de revolução por medidas
  // (pipeline/revolucao/gerar_metal_pecas.py): as 4 asas de cima (fixas também na peça real) viram um anel contínuo de y 5,0 a 7,0 mm e r até
  // 10,77 mm, a largura do DF145 (Beywiki, Libra_DF145BS: Full Width 21,53). O perfil por raio é o dos tracks reais (pino, barriga em y 3,5,
  // tubo e anel do post até 10,5). O sólido medido tem 1,15 cm³ (STL de 06-10-2026): com 1,3 g a densidade uniforme sai 1,13 g/cm³ (ABS 1,07)
  geometria: 'tr-df105',
  altura: mm(
    10.5,
    fonte(
      'beywiki', 'Metal_Fight_Beyblade_-_Track_List: http://wiki.worldbeyblade.org/index.php?title=Metal_Fight_Beyblade_-_Track_List',
      'aproximação: nenhuma fonte dá a altura do DF105; 10,5 vem da convenção do nome (o 105 é a altura em mm, como a W105 e a 105)'
    )
  ),
});
