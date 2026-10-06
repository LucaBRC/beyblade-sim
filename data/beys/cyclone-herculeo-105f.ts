// claude---(juntar-6) Cyclone Herculeo 105F (Hasbro BB-94): as peças do Herculeo (leva-rex-serpent) com o track 105 e a ponta F (leva-dump-soltas). Sem STL do
// bey montado.
// Massas da Fandom (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Herculeo 2,8 + Fusion Wheel Cyclone 32,6 + Spin Track 105 1,1 + F 0,6 =
// 38,1 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'cyclone-herculeo-105f',
  nome: 'Cyclone Herculeo 105F',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Cyclone_Herculeo_105F', 'Type=Attack, SpinDirection=Right-Spin (infobox; Hasbro BB-94)'),
  pecas: { face: 'herculeo', clearWheel: 'herculeo', metalWheel: 'cyclone', track: '105', tip: 'f' },
  // aproximação: sem STL do bey montado; o mesmo método do Galaxy Pegasus W105R2F (track 105): o hR que dá a folga crua ponta × track de −3,10 (Storm, hR 15,0)
  // a −3,69 mm (Rock no 14,5 do STL) com as malhas deste bey (o meio, −3,40, dá 12,65). O hR vem das mesmas contas do tests/content/pilha-bey.test.ts
  alturaDaRoda: faixaMm(12.36, 12.95, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (F × 105)')),
});
