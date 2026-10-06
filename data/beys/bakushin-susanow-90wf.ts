// claude---(leva-dump-combos) Bakushin Susanow 90WF (Takara BB-122, WBBA; Hasbro BB-122A, Metal Fury 2-Pack Ambush Attack), peças do dump do 3DS.
// Massas (Fandom, 06-10-2026): face 1,0 + Energy Ring Susanow 3,3 + Bakushin 32,3 + 90 0,9 + WF 0,6 = 38,1 g (a Hasbro lista 36,1 g no produto)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'bakushin-susanow-90wf',
  nome: 'Bakushin Susanow 90WF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Bakushin_Susanow_90WF',
    'Type=Attack (infobox, wikitext pela API do MediaWiki, 06-10-2026); a Beywiki também: "beyblade type = Attack"'
  ),
  pecas: { face: 'susanow', clearWheel: 'susanow', metalWheel: 'bakushin', track: '90', tip: 'wf' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos beys do dump (folga crua ponta × track, a conta de
  // tests/content/pilha-bey.test.ts, de −3,69 a −3,10 mm; −3,40 no meio, o valor mais comum entre os beys do dump com track): WF × 90 e a roda Bakushin: +1,81
  // mm no hR 14,5
  alturaDaRoda: faixaMm(9.00, 9.59, fonte('estimativa', 'encaixe ponta × track dos beys do dump',
    'folga crua −3,69 a −3,10 mm com as malhas deste bey (WF × 90 e a roda Bakushin: +1,81 mm no hR 14,5)')),
});
