// claude---(beys-novos)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'flame-sagittario-c145s',
  nome: 'Flame Sagittario C145S',
  sentido: 'direita',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Flame_Sagittario_C145S', 'Type=Stamina (infobox)'),
  pecas: { face: 'sagittario', clearWheel: 'sagittario', metalWheel: 'flame', track: 'c145', tip: 's' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL
  alturaDaRoda: faixaMm(17.83, 18.43, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey')),
});
