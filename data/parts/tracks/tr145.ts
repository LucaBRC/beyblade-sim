// claude---(leva-dump-soltas)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'tr145',
  nome: 'Spin Track Triple Roller 145 (TR145)',
  massa: g(
    3.5,
    fonte(
      'fandom', 'Spin Track - Triple Roller 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Triple_Roller_145',
      'Weight=3.5 grams (infobox, wikitext pela API do MediaWiki, 06-10-2026)'
    )
  ),
  geometria: 'tr-tr145',
  // aproximação: os 3 rolos das pontas das asas giram soltos na peça real (Fandom: "free-spinning rollers"); aqui ficam RÍGIDOS, como no ED145 (o sim não tem
  // grau de liberdade interno). A malha TR_TR145 tem 14,56 mm de altura (y 0,04 a 14,60) e o nome diz 145 = 14,5 mm (como o ED145); sem altura publicada nas
  // fontes lidas
  altura: mm(14.5, fonte('dump-3ds', 'TR_TR145', 'TR145: altura nominal 14,5 mm (a série 145 da Fandom e da Beywiki); malha 14,56 mm')),
});
