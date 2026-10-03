// claude---(beys-lote-a)
// tipo oficial: ataque (http://wiki.worldbeyblade.org/index.php?title=Storm_Capricorne_M145Q, "beyblade type = Attack")
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-capricorn-m145q',
  nome: 'Storm Capricorn M145Q',
  sentido: 'direita',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Capricorn_M145Q', 'Type=Attack (infobox)'),
  // aproximação: simétrico (o M145 e a Q são excêntricos na peça real; ver data/parts/tracks/m145.ts e data/parts/tips/q.ts)
  pecas: { face: 'capricorn', clearWheel: 'capricorn', metalWheel: 'storm', track: 'm145', tip: 'q' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL (malha do M145: 14,80 mm)
  alturaDaRoda: faixaMm(16.7, 17.29, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (Q × M145: −5,39 mm no hR 15,0)')),
});
