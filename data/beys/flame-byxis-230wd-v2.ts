// claude---(leva-v2-b) Flame Byxis 230WD v2: o STL do dono (Flame Byxis.stl) com as 5 peças da v1 (cada corpo é cópia exata do dump 3DS:
// acervo/modelagem/flame-byxis-230wd-v2/identificacao.json);
// entra como bey à parte, com o glb pintado pelo brinquedo real e o emblema da face (acervo/modelagem/flame-byxis-230wd-v2). A v1 (flame-byxis-230wd) fica.
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'flame-byxis-230wd-v2',
  nome: 'Flame Byxis 230WD v2',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Flame_Byxis_230WD',
    'Type=Balance, SpinDirection=Right-Spin (infobox, wikitext pela API do MediaWiki, 03-10-2026)'
  ),
  pecas: { face: 'byxis', clearWheel: 'byxis', metalWheel: 'flame', track: '230', tip: 'wd' },
  alturaDaRoda: faixaMm(25.332, 25.572, fonte('stl', 'montagem do STL do dono (acervo/modelagem/flame-byxis-230wd-v2/montagem.json)',
    'o mesmo hR da v1, medido neste STL do dono (acervo/modelagem/flame-byxis-230wd/montagem.json) e conferido na v2 (acervo/modelagem/flame-byxis-230wd-v2/montagem.json: 25.452); fundo da borda (r ≥ 16 mm) da roda a 25.452 mm acima do fundo da ponta (a ponta em 0); a faixa é ±0,12')),
});
