// claude---(leva-dump-combos) Counter Leone D125B (Takara: jogo de Wii Gachinko Stadium, base BB-22 Leone D125B; Hasbro: com o jogo Metal Fusion), peças do
// dump do 3DS.
// Massas (Fandom, 06-10-2026): face 1,0 + Energy Ring Leone I 3,0 + Counter 29,2 + D125 1,7 + B 0,6 = 35,5 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'counter-leone-d125b',
  nome: 'Counter Leone D125B',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Counter_Leone_D125B',
    'Type=Defense (infobox, wikitext pela API do MediaWiki, 06-10-2026); a Beywiki também: "beyblade type = Defense"'
  ),
  // a face é a Leone I do dump: a Face Bolt Counter Leone não tem malha no dump (toda Face Bolt tem o mesmo molde, só muda o adesivo)
  pecas: { face: 'leone', clearWheel: 'leone', metalWheel: 'counter', track: 'd125', tip: 'b' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos beys do dump (folga crua ponta × track, a conta de
  // tests/content/pilha-bey.test.ts, de −3,69 a −3,10 mm; −3,40 no meio, o valor mais comum entre os beys do dump com track): B × D125 e a roda Counter: −1,38
  // mm no hR 14,5
  alturaDaRoda: faixaMm(12.19, 12.78, fonte('estimativa', 'encaixe ponta × track dos beys do dump',
    'folga crua −3,69 a −3,10 mm com as malhas deste bey (B × D125 e a roda Counter: −1,38 mm no hR 14,5)')),
});
