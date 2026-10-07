// claude---(integra-assets)
import { faixaMm, fonte, g, mm, track } from '../../../src/content/autoria.ts';
export default track({
  id: 'th170',
  nome: 'Spin Track Triple Height 170 (TH170)',
  massa: g(
    4.4,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Spin_Track_-_Triple_Height_170',
      'Weight=4.4 grams (WBO 4,39 g); a malha é o STL do dono, na altura 170 (o track muda entre 170, 195 e 220)'
    )
  ),
  geometria: 'tr-th170',
  altura: mm(
    17.0,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Spin_Track_-_Triple_Height_170',
      'a pose 170 (17,0 mm; o STL mede 17,004), a de fábrica e a do modo 0; as outras duas alturas são modos do Beat Lynx (alturaDoTrack)'
    )
  ),
  // claude---(modos-motor) até onde o track vai: a faixa que o `alturaDoTrack` de um modo pode pedir (o hR sobe a diferença; a malha não muda)
  faixaDeAltura: faixaMm(
    17.0, 22.0,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Beat_Lynx_TH170WD',
      `Trivia: "TH170 is the only Spin Track that has a height of 17 millimeters, and to an extent, the only Spin Track that's 19.5 and 22 millimeters tall."`
    )
  ),
});
