// claude---(beys-lote-b)
// tipo oficial: ataque (http://wiki.worldbeyblade.org/index.php?title=Wind_Aquario_100HF/S): a página é a do combo da
// Takara, Wind Aquario, com a Light Wheel Wind; este é o combo Hasbro, com a roda Storm (Fandom, Storm_Aquario_100HF/S: Attack)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-aquario-100hf-s',
  nome: 'Storm Aquario 100HF/S',
  sentido: 'direita', // Fandom (Storm_Aquario_100HF/S): Right-Spin
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Aquario_100HF/S', 'Type=Attack (infobox)'),
  pecas: { face: 'aquario', clearWheel: 'aquario', metalWheel: 'storm', track: '100', tip: 'hf-s' }, // HF/S no modo HF
  // claude---(modos-motor) HF/S: o modo 0 é o Hole Flat (a malha BO_HF_S_HF); o Spike é a variante `s` da ponta (Fandom, Performance_Tip_-_Hole_Flat/Spike:
  // "The tip can be changed in between battles, from Hole Flat to Spike")
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'hf', nome: 'Hole Flat', descricao: 'Ponta Hole Flat, plana. Na peça real: mais ataque (4) que stamina (3).' },
    { id: 's', nome: 'Spike', ponta: 's', descricao: 'Ponta Spike, afiada. Na peça real: mais stamina (4) e defesa (2) que ataque (1).' },
  ],
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL
  alturaDaRoda: faixaMm(14.98, 15.57, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (HF/S × 100: −3,67 mm no hR 15,0)')),
});
