// claude---(assets-l1b)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'flame-byxis-230wd',
  nome: 'Flame Byxis 230WD',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Flame_Byxis_230WD',
    'Type=Balance, SpinDirection=Right-Spin (infobox, wikitext pela API do MediaWiki, 03-10-2026)'
  ),
  pecas: { face: 'byxis', clearWheel: 'byxis', metalWheel: 'flame', track: '230', tip: 'wd' },
  // o hR da montagem do STL do dono (acervo/modelagem/flame-byxis-230wd/montagem.json): fundo da borda (r ≥ 16 mm) da roda Flame a 25,452 mm acima do fundo da
  // WD (a ponta em 0); a faixa é ±0,12
  alturaDaRoda: faixaMm(25.332, 25.572, fonte('stl', 'montagem do STL do dono (acervo/modelagem/flame-byxis-230wd/montagem.json)',
    'fundo da borda (r ≥ 16 mm) da roda Flame a 25,452 mm acima do fundo da WD (a ponta em 0)')),
});
