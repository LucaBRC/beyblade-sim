// claude---(metal-c) Twisted Befall BD145RSF (Hasbro B-127, Meteor Shower Attack 2-Pack; Hybrid Wheel System): combo oficial que fecha só com peças
// que o jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Befall 2,9 + Fusion Wheel Twisted (Basalt) 47,6 + Spin Track Boost Disk
// 145 8,0 + Performance Tip RSF (Rubber Semi-Flat), forma do STL do dono 0,8 = 60,3 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'twisted-befall-bd145rsf',
  nome: 'Twisted Befall BD145RSF',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Twisted_Befall_BD145RSF',
    'Type=Defense, Face Bolt befall + Energy Ring befall + Fusion Wheel twisted + Spin Track BD145 + Performance Tip RSF (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'befall', clearWheel: 'befall', metalWheel: 'twisted', track: 'bd145', tip: 'rsf' },
  // aproximação: sem STL do bey montado; hR com semente no Hades Kerbecs BD145DS (o mesmo track BD145, hR 16,41 do STL do dono, folga crua ponta ×
  // track de −4,87 mm: o BD145 entra mais fundo que os −3,4 mm dos outros tracks; a conta de −3,4 dava hR 22,6 (Horogium) e 20,4 mm (Befall) e
  // passava o teto de altura do centro de massa), recentrada pela folga
  alturaDaRoda: faixaMm(18.66, 19.25, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −4,87 mm no Hades Kerbecs BD145DS (hR 16,41 do STL), ± 0,3 mm: o hR que dá essa folga com as malhas deste bey (RSF × BD145)')),
});
