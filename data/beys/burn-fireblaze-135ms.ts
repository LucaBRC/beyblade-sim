// claude---(beys-lote-a)
// tipo oficial: stamina (http://wiki.worldbeyblade.org/index.php?title=Burn_Phoenix_135MS, "beyblade type = Stamina")
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'burn-fireblaze-135ms',
  nome: 'Burn Fireblaze 135MS',
  sentido: 'direita',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Burn_Fireblaze_135MS', 'Type=Stamina (infobox)'),
  // nome da Hasbro (Takara: Burn Phoenix 135MS)
  pecas: { face: 'fireblaze', clearWheel: 'fireblaze', metalWheel: 'burn', track: '135', tip: 'ms' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL (a MS é alta: 11,03 mm)
  alturaDaRoda: faixaMm(16.43, 17.02, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (MS × 135: −5,12 mm no hR 15,0)')),
});
