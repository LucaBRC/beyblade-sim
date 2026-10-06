// claude---(leva-v2-b) Spiral Lyre ED145MF v2: o STL do dono (zips/Osatoikpoo/spiral-lyre/Spiral Lyre.stl) com as 5 peças da v1 (cada corpo é cópia exata do
// dump 3DS: acervo/modelagem/spiral-lyre-ed145mf-v2/identificacao.json);
// entra como bey à parte, com o glb pintado pelo brinquedo real e o emblema da face (acervo/modelagem/spiral-lyre-ed145mf-v2). A v1 (spiral-lyre-ed145mf) fica.
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'spiral-lyre-ed145mf-v2',
  nome: 'Spiral Lyre ED145MF v2',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Spiral_Lyre_ED145MF',
    'Type=Attack, SpinDirection=Right-Spin (infobox, wikitext pela API do MediaWiki, 03-10-2026)'
  ),
  pecas: { face: 'lyre', clearWheel: 'lyre', metalWheel: 'spiral', track: 'ed145', tip: 'mf' },
  alturaDaRoda: faixaMm(18.174, 18.414, fonte('stl', 'montagem do STL do dono (acervo/modelagem/spiral-lyre-ed145mf-v2/montagem.json)',
    'o mesmo hR da v1, medido neste STL do dono (acervo/modelagem/spiral-lyre-ed145mf/montagem.json) e conferido na v2 (acervo/modelagem/spiral-lyre-ed145mf-v2/montagem.json: 18.294); fundo da borda (r ≥ 16 mm) da roda a 18.294 mm acima do fundo da ponta (a ponta em 0); a faixa é ±0,12')),
});
