// claude---(leva-dump-soltas)
// Divine Crown TR145D (Takara: BB-116 Random Booster Vol. 8 Jade Jupiter; Hasbro: B-137), das peças do dump do 3DS. Massas da Fandom (wikitext pela API do
// MediaWiki, 06-10-2026): face 1,0 + Energy Ring 3,1 + Divine 30,5 + TR145 3,5 + D 0,7 = 38,8 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'divine-crown-tr145d',
  nome: 'Divine Crown TR145D',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Divine_Crown_TR145D', 'Type=Defense, SpinDirection=Right-Spin (infobox)'),
  pecas: { face: 'crown', clearWheel: 'crown', metalWheel: 'divine', track: 'tr145', tip: 'd' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL
  alturaDaRoda: faixaMm(13.33, 15.33, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá o meio dessa faixa (−3,40 mm) com as malhas deste bey (D × TR145: -2,73 mm no hR 15,0); sem STL com o track TR145: faixa de ±1,0 mm, a incerteza do estimador (mediana 0,46, p90 2,55 mm; src/content/oficina-combo.ts)')),
});
