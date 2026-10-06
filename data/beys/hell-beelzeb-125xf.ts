// claude---(leva-evolution-ds) Hell Beelzeb 125XF (Takara Tomy BB-123, Random Booster Vol. 9 Fusion Hades, 28/12/2011; Hybrid Wheel System, Metal Fury).
// Combo da infobox da Fandom (06-10-2026): Face Bolt Beelzeb, Energy Ring Beelzeb, Fusion Wheel Hell, Spin Track 125, Performance Tip XF. A Hell é a Hades
// do jogo (Hell Kerbecs BD145DS = Hades Kerbecs no Ocidente: data/parts/metal-wheels/hades.ts). Face e Energy Ring: malhas do Evolution (3DS, rips-jogos).
// Massas da Fandom: face 1,0 + Energy Ring 3,0 + Fusion Wheel 39,6 + Spin Track 125 1,0 + XF 0,68 = 45,28 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'hell-beelzeb-125xf',
  nome: 'Hell Beelzeb 125XF',
  sentido: 'direita', // Fandom (Hell_Beelzeb_125XF): SpinDirection = Right-Spin
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Hell_Beelzeb_125XF', 'Type=Attack (infobox, 06-10-2026)'),
  pecas: { face: 'beelzeb', clearWheel: 'beelzeb', metalWheel: 'hades', track: '125', tip: 'xf' },
  // sem STL do bey montado. A conta da Oficina (folga ponta × track mediana dos 41 beys de fábrica, hRPelaFolga) dá 14,63 mm, mas com as malhas do
  // STL do dono ela erra para cima: no Death Quetzalcoatl 125RDF (track 125) dá 15,26 contra 13,1 da montagem (+2,16 mm) e no Omega Dragonis 85XF
  // (ponta XF) dá 10,89 contra 8,64 (+2,25 mm). Aproximação: 14,63 menos a média desse excesso (2,20 mm) = 12,43 mm, ±0,5
  alturaDaRoda: faixaMm(11.93, 12.93, fonte('estimativa', 'hR pela folga ponta × track corrigido pelos beys do dono que dividem o track 125 e a ponta XF',
    '14,63 (hRPelaFolga) − 2,20 (excesso médio nos dois beys de STL: Death 125RDF +2,16 e Omega 85XF +2,25) = 12,43 mm, ±0,5 mm')),
});
