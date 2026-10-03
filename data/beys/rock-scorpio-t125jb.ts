// claude---(beys-lote-a)
// tipo oficial: defesa (http://wiki.worldbeyblade.org/index.php?title=Rock_Escolpio_T125JB, "beyblade type = Defense")
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'rock-scorpio-t125jb',
  nome: 'Rock Scorpio T125JB',
  sentido: 'direita',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Rock_Scorpio_T125JB', 'Type=Defense (infobox)'),
  // nome da Hasbro (Takara: Rock Escolpio T125JB); a Rock do jogo é o molde de 0 cilindros (31,4 g)
  pecas: { face: 'scorpio', clearWheel: 'scorpio', metalWheel: 'rock', track: 't125', tip: 'jb' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL. Fica ~2 mm abaixo dos
  // beys de track 145 com a Rock (Rock Leone no 14,5 do STL) porque o T125 é 2 mm mais baixo
  alturaDaRoda: faixaMm(12.02, 12.61, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (JB × T125: −0,71 mm no hR 15,0)')),
});
