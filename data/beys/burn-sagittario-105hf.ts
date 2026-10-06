// claude---(metal-a) Burn Sagittario 105HF (Takara Tomy, Random Booster Vol. 6 Killer Beafowl (a página da Fandom tem {{Cleanup}}, mas o infobox e as
// seções dão o combo); Hybrid Wheel System): peças já no jogo, sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Sagittario I 2,80 + Fusion Wheel Burn 31,50 + Spin Track 105 1,10 +
// Performance Tip HF 0,60 = 37,00 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'burn-sagittario-105hf',
  nome: 'Burn Sagittario 105HF',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Burn_Sagittario_105HF',
    'Type=Balance, Face Bolt Sagittario + Energy Ring Sagittario + Fusion Wheel Burn + Spin Track 105 + Performance Tip HF (página do bey na Fandom, wikitext pela API do MediaWiki com curl em 06-10-2026)'),
  pecas: { face: 'sagittario', clearWheel: 'sagittario', metalWheel: 'burn', track: '105', tip: 'hf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(11.28, 11.87, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): '
    + 'o hR que dá essa folga com as malhas deste bey (HF × 105)')),
});
