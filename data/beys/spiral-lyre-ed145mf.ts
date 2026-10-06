// claude---(assets-l1b)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'spiral-lyre-ed145mf',
  nome: 'Spiral Lyre ED145MF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Spiral_Lyre_ED145MF',
    'Type=Attack, SpinDirection=Right-Spin (infobox, wikitext pela API do MediaWiki, 03-10-2026)'
  ),
  pecas: { face: 'lyre', clearWheel: 'lyre', metalWheel: 'spiral', track: 'ed145', tip: 'mf' },
  // o hR da montagem do STL do dono (acervo/modelagem/spiral-lyre-ed145mf/montagem.json): fundo da borda (r ≥ 16 mm) da roda Spiral a 18,294 mm acima do fundo
  // da MF (a ponta em 0); a faixa é ±0,12
  alturaDaRoda: faixaMm(18.174, 18.414, fonte('stl', 'montagem do STL do dono (acervo/modelagem/spiral-lyre-ed145mf/montagem.json)',
    'fundo da borda (r ≥ 16 mm) da roda Spiral a 18,294 mm acima do fundo da MF (a ponta em 0)')),
});
