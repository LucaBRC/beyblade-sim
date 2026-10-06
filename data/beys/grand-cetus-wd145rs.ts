// claude---(assets-l1a) Grand Cetus WD145RS (Hasbro; Takara: Grand Ketos, BB-82; Hybrid Wheel System), do STL do dono (acervo/modelagem/grand-cetus-wd145rs).
// Massas da Fandom (wikitext pela API do MediaWiki, 04-10-2026): face 1,0 + Energy Ring 2,5 + Grand 29,3 + WD145 3,6 + RS 0,8 = 37,2 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'grand-cetus-wd145rs',
  nome: 'Grand Cetus WD145RS',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Grand_Cetus_WD145RS',
    'Type=Defense, SpinDirection=Right-Spin (infobox, wikitext pela API do MediaWiki, 04-10-2026)'
  ),
  pecas: { face: 'cetus', clearWheel: 'cetus', metalWheel: 'grand', track: 'wd145', tip: 'rs' },
  // aproximação: o assento do jogo põe a Energy Ring 0,16 mm abaixo da posição do STL do dono (20,146 contra 20,306 mm) e a face junto (16,139
  // contra 16,303); track +0,03 e roda −0,01. Arredondado para o assento: 2,5 g × 0,16 mm movem o centro de massa do bey em 0,01 mm
  // o hR da montagem do STL: fundo da roda (borda r ≥ 16 mm) a 17,954 mm do fundo da ponta (acervo/modelagem/grand-cetus-wd145rs/montagem.json); a faixa é
  // ±0,12
  alturaDaRoda: faixaMm(17.834, 18.074, fonte('stl', 'montagem do STL do dono (acervo/modelagem/grand-cetus-wd145rs/montagem.json)',
    'fundo do MW_Grand em z −0,570 e da ponta (a borracha da RS) em −18,524: 17,954 mm')),
});
