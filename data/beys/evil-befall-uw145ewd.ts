// claude---(assets-l1a) Evil Befall UW145EWD (Takara: Killer Beafowl, BB-100; Hybrid Wheel System), do STL do dono (acervo/modelagem/evil-befall-uw145ewd).
// Massas da Fandom (wikitext pela API do MediaWiki, 04-10-2026): face 1,0 + Energy Ring 2,9 + Evil 31,2 + UW145 3,5 + EWD 1,2 = 39,8 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'evil-befall-uw145ewd',
  nome: 'Evil Befall UW145EWD',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Evil_Befall_UW145EWD',
    'Type=Balance, SpinDirection=Right-Spin (infobox, wikitext pela API do MediaWiki, 04-10-2026)'
  ),
  pecas: { face: 'befall', clearWheel: 'befall', metalWheel: 'evil', track: 'uw145', tip: 'ewd' },
  // aproximação: o assento do jogo põe cada peça encostada na de baixo; no STL do dono a Energy Ring fica 0,47 mm acima da roda (pilha 17,873 contra
  // 18,347 mm) e a face junto (13,889 contra 14,355); o track +0,04 e a roda −0,03 (célula de 0,1 mm do perfil). Arredondado para o assento: a ring
  // tem 2,9 g e 0,47 mm movem o centro de massa do bey em 0,03 mm, e o sim trata o bey como corpo de revolução
  // o hR da montagem do STL: fundo da roda (borda r ≥ 16 mm) a 14,358 mm do fundo da ponta (acervo/modelagem/evil-befall-uw145ewd/montagem.json); a faixa é
  // ±0,12
  alturaDaRoda: faixaMm(14.238, 14.478, fonte('stl', 'montagem do STL do dono (acervo/modelagem/evil-befall-uw145ewd/montagem.json)',
    'fundo do MW_Evil em z 17,540 e da ponta em 3,182: 14,358 mm')),
});
