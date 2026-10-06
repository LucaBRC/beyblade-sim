// claude---(leva-dump-soltas)
// Divine Fox 90W²D (Takara: BB-116 Random Booster Vol. 8 Jade Jupiter), das peças do dump do 3DS. Massas da Fandom (wikitext pela API do MediaWiki, 06-10-2026): face 1,0 + Energy Ring 3,1 + Divine 30,5 + 90 0,9 + W²D 0,8 = 36,3 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'divine-fox-90w2d',
  nome: 'Divine Fox 90W²D',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Divine_Fox_90W%C2%B2D', 'Type=Defense, SpinDirection=Right-Spin (infobox)'),
  pecas: { face: 'fox', clearWheel: 'fox', metalWheel: 'divine', track: '90', tip: 'w2d' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL
  alturaDaRoda: faixaMm(8.10, 8.90, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá o meio dessa faixa (−3,40 mm) com as malhas deste bey (W2D × 90: 3,2 mm no hR 15,0); o Wing Pegasis 90WF (track 90) mede 10,147 a 10,387 no STL, mas a ponta W2D entra menos fundo no track que a WF; o Fang Leone 130W2D (STL, folga crua −2,94 a hR 14,0) põe a W2D a hR ~8,86: a faixa cobre o estimado (8,40) e esse (8,86)')),
});
