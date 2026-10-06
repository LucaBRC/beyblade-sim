// claude---(metal-c) Vulcan Horogium BD145RS (Takara Tomy BB-109, Random Booster Vol. 7 Beat Lynx; Hybrid Wheel System): combo oficial que fecha só
// com peças que o jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Tempo 2,7 + Fusion Wheel Vulcan 33,1 + Spin Track Boost Disk 145 8,0 +
// Performance Tip RS (Rubber Spike) 0,8 = 45,6 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'vulcan-horogium-bd145rs',
  nome: 'Vulcan Horogium BD145RS',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Vulcan_Horogium_BD145RS',
    'Type=Defense, Face Bolt tempo + Energy Ring tempo + Fusion Wheel vulcan + Spin Track BD145 + Performance Tip RS (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'tempo', clearWheel: 'tempo', metalWheel: 'vulcan', track: 'bd145', tip: 'rs' },
  // aproximação: sem STL do bey montado; hR com semente no Hades Kerbecs BD145DS (o mesmo track BD145, hR 16,41 do STL do dono, folga crua ponta ×
  // track de −4,87 mm: o BD145 entra mais fundo que os −3,4 mm dos outros tracks; a conta de −3,4 dava hR 22,6 (Horogium) e 20,4 mm (Befall) e
  // passava o teto de altura do centro de massa), recentrada pela folga
  alturaDaRoda: faixaMm(20.78, 21.37, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −4,87 mm no Hades Kerbecs BD145DS (hR 16,41 do STL), ± 0,3 mm: o hR que dá essa folga com as malhas deste bey (RS × BD145)')),
});
