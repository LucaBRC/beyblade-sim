// claude---(leva-dump-soltas)
// Ray Gil 100RSF (Takara: BB-91 Booster, Metal Masters), das peças do dump do 3DS. Massas da Fandom (wikitext pela API do MediaWiki, 06-10-2026): face 1,0 +
// Energy Ring 2,7 + Ray 29,4 + 100 1,0 + RSF 0,8 = 34,9 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'ray-gil-100rsf',
  nome: 'Ray Gil 100RSF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Ray_Gil_100RSF', 'Type=Attack, SpinDirection=Right-Spin (infobox; Takara BB-91, Metal Masters)'),
  pecas: { face: 'gil', clearWheel: 'gil', metalWheel: 'ray', track: '100', tip: 'rsf' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL
  alturaDaRoda: faixaMm(10.90, 11.62, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá o meio dessa faixa (−3,40 mm) com as malhas deste bey (RSF × 100: 0,09 mm no hR 15,0); o Blitz Striker 100RSF, com o mesmo track 100 e a mesma ponta RSF, mede 10,896 a 11,136 no STL do dono: a faixa vai de lá (10,90) ao estimado (11,62)')),
});
