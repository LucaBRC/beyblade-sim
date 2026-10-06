// claude---(metal-b) Galaxy Sagittario 145CS (Random Booster Vol. 6 Killer Beafowl; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Sagittario 2,80 + Fusion Wheel Galaxy 29,40 + Spin Track 145 1,40 +
// Performance Tip CS 0,80 = 35,40 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'galaxy-sagittario-145cs',
  nome: 'Galaxy Sagittario 145CS',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Galaxy_Sagittario_145CS',
    'Type=Attack, Face Bolt Sagittario + Energy Ring Sagittario + Fusion Wheel Galaxy + Spin Track 145 + Performance Tip CS (página do bey na Fandom, wikitext pela API do MediaWiki via curl em 06-10-2026)'
  ),
  pecas: { face: 'sagittario', clearWheel: 'sagittario', metalWheel: 'galaxy', track: '145', tip: 'cs' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (16,81 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: galaxy-pegasus-w105r2f-v2:−1,96, kreis-cygnus-145wd:−0,42,
  // ray-unicorno-d125cs-v2:0,74, rock-leone-145wb-v2:0,91, rock-leone-145wb:0,91): +0,17 mm, hR 16,98 mm
  alturaDaRoda: faixaMm(16.685, 17.275, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
