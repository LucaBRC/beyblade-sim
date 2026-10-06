// claude---(metal-b) Hell Kerbecs BD145EWD Blue Inferno (Takara Tomy, prêmio de sorteio (3000 unidades) em 2011, Blue Inferno Ver.; Hybrid Wheel
// System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Kerbecs 3,50 + Fusion Wheel Hell 39,60 + Spin Track BD145 8,00 +
// Performance Tip EWD 1,20 = 53,30 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'hell-kerbecs-bd145ewd',
  nome: 'Hell Kerbecs BD145EWD Blue Inferno',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Hell_Kerbecs_BD145EWD',
    'Type=Stamina, Face Bolt Kerbecs + Energy Ring Kerbecs + Fusion Wheel Hell + Spin Track BD145 + Performance Tip EWD (página do bey na Fandom, wikitext pela API do MediaWiki via curl em 06-10-2026)'
  ),
  pecas: { face: 'kerbecs', clearWheel: 'kerbecs', metalWheel: 'hades', track: 'bd145', tip: 'ewd' },
  // aproximação: sem STL do bey montado; hR pela mesma semente do BD145 que o Hades Kerbecs BD145DS usa (mesma roda e mesmo track): régua crua ponta ×
  // track de 17,92 mm menos 1,48 mm do excesso da malha TR_BD145 (15,98 contra 14,50 publicados, artefato da pose do dump; ver
  // hades-kerbecs-bd145ds.ts) = 16,44 mm. O estimador genérico dava 18,22 (ignora o BD145 e deixaria o bey 1,8 mm mais alto que o Hades Kerbecs)
  alturaDaRoda: faixaMm(16.145, 16.735, fonte('estimativa', 'encaixe ponta × track, com o BD145 na altura publicada',
    'régua 17,92 menos 1,48 mm (malha TR_BD145 15,98 − Full Height 14,50 da Beywiki, como no Hades Kerbecs BD145DS), ± 0,3 mm')),
});
