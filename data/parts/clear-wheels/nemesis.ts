// claude---(sistema-4d)
import { clearWheel, fonte, g } from '../../../src/content/autoria.ts';

export default clearWheel({
  id: 'nemesis',
  nome: '4D Clear Wheel Nemesis',
  // o Energy Ring "Nemesis A" do Diablo Nemesis X:D (Fandom). claude---(integra-stl) malha do STL do dono (cw-nemesis--plastico.stl, 37,98 mm)
  massa: g(3.23, fonte('beywiki', 'Diablo Nemesis X:D: http://wiki.worldbeyblade.org/index.php?title=Diablo_Nemesis_X:D',
    'a Fandom (Energy Ring - Nemesis A) não dá o peso; lido da cópia local do wikitext (D:\\searchbeyblade\\lote-3)')),
  geometria: 'cw-nemesis',
});
