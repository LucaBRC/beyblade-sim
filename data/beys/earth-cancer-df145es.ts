// claude---(metal-a) Earth Cancer DF145ES (Takara Tomy, Random Booster Vol. 4 Mirage Virgo; Hybrid Wheel System (a Fandom chama a face e o anel de
// Gasher; o jogo, também)): peças já no jogo, sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Gasher 3,10 + Fusion Wheel Earth 30,80 + Spin Track Down Force 145
// 1,70 + Performance Tip ES 1,00 = 37,60 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'earth-cancer-df145es',
  nome: 'Earth Cancer DF145ES',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Earth_Cancer_DF145ES',
    'Type=Stamina, Face Bolt Gasher + Energy Ring Gasher + Fusion Wheel Earth + Spin Track DF145 + Performance Tip ES (página do bey na Fandom, wikitext pela API do MediaWiki com curl em 06-10-2026)'),
  pecas: { face: 'gasher', clearWheel: 'gasher', metalWheel: 'earth', track: 'df145', tip: 'es' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(16.92, 17.51, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): '
    + 'o hR que dá essa folga com as malhas deste bey (ES × DF145)')),
});
