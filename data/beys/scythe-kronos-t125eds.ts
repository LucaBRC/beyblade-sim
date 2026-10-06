// claude---(assets-l1b)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'scythe-kronos-t125eds',
  nome: 'Scythe Kronos T125EDS',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Scythe_Kronos_T125EDS',
    'Type=Stamina, SpinDirection=Right-Spin (infobox, wikitext pela API do MediaWiki, 03-10-2026)'
  ),
  pecas: { face: 'kronos', clearWheel: 'kronos', metalWheel: 'scythe', track: 't125', tip: 'eds' },
  // o hR da montagem do STL do dono (acervo/modelagem/scythe-kronos-t125eds/montagem.json): fundo da borda (r ≥ 16 mm) da roda Scythe a 13,943 mm acima do
  // fundo da EDS (a ponta em 0); a faixa é ±0,12
  alturaDaRoda: faixaMm(13.823, 14.063, fonte('stl', 'montagem do STL do dono (acervo/modelagem/scythe-kronos-t125eds/montagem.json)',
    'fundo da borda (r ≥ 16 mm) da roda Scythe a 13,943 mm acima do fundo da EDS (a ponta em 0)')),
});
