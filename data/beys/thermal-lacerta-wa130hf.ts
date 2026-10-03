// claude---(beys-lote-b)
// tipo oficial: equilíbrio (http://wiki.worldbeyblade.org/index.php?title=Thermal_Lacerta_WA130HF)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'thermal-lacerta-wa130hf',
  nome: 'Thermal Lacerta WA130HF',
  sentido: 'direita', // Fandom (Thermal_Lacerta_WA130HF): Right-Spin
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Thermal_Lacerta_WA130HF', 'Type=Balance (infobox)'),
  pecas: { face: 'lacerta', clearWheel: 'lacerta', metalWheel: 'thermal', track: 'wa130', tip: 'hf' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL
  alturaDaRoda: faixaMm(13.80, 14.39, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (HF × WA130: −2,49 mm no hR 15,0)')),
});
