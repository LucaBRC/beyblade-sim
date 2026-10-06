// claude---(metal-d) Poison Phoenix WA130SD (Takara Tomy BB-82, Random Booster Vol. 5 Grand Ketos (2010); Phoenix é o Fireblaze do ocidente; Hybrid
// Wheel System). Sem STL do bey montado. Combo oficial que fecha só com peças que o jogo já tinha (um dos 8 que a trilha metal-b deixou de fora).
// Massas (as das peças em data/parts): face 1,00 + Energy Ring Fireblaze 2,90 + Fusion Wheel Poison 29,80 + Spin Track WA130 2,30 + Performance Tip
// SD 0,60 = 36,60 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'poison-phoenix-wa130sd',
  nome: 'Poison Phoenix WA130SD',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Poison_Phoenix_WA130SD',
    'Type=Balance, Face Bolt Fireblaze + Energy Ring Fireblaze + Fusion Wheel Poison + Spin Track WA130 + Performance Tip SD (infobox da página do bey na Fandom, wikitext pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'fireblaze', clearWheel: 'fireblaze', metalWheel: 'poison', track: 'wa130', tip: 'sd' },
  // aproximação: sem STL do bey montado e sem bey com STL que divida roda, track ou ponta com este; hR pela conta crua ponta × track (16,28 mm), sem
  // correção (faixa de ±1,0 mm, a incerteza do estimador, em vez de ±0,3)
  alturaDaRoda: faixaMm(15.279, 17.279, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track, sem correção (nenhum bey com STL divide peça com este; ±1,0 mm, a incerteza do estimador)')),
});
