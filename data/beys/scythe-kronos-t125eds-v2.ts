// claude---(leva-v2-b) Scythe Kronos T125EDS v2: o STL do dono (zips/Osatoikpoo/scythe-kronos-ikpoo/Scythe Kronos.stl) com as 5 peças da v1 (cada corpo é cópia
// exata do dump 3DS: acervo/modelagem/scythe-kronos-t125eds-v2/identificacao.json);
// entra como bey à parte, com o glb pintado pelo brinquedo real e o emblema da face (acervo/modelagem/scythe-kronos-t125eds-v2). A v1 (scythe-kronos-t125eds)
// fica.
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'scythe-kronos-t125eds-v2',
  nome: 'Scythe Kronos T125EDS v2',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Scythe_Kronos_T125EDS',
    'Type=Stamina, SpinDirection=Right-Spin (infobox, wikitext pela API do MediaWiki, 03-10-2026)'
  ),
  pecas: { face: 'kronos', clearWheel: 'kronos', metalWheel: 'scythe', track: 't125', tip: 'eds' },
  alturaDaRoda: faixaMm(13.823, 14.063, fonte('stl', 'montagem do STL do dono (acervo/modelagem/scythe-kronos-t125eds-v2/montagem.json)',
    'o mesmo hR da v1, medido neste STL do dono (acervo/modelagem/scythe-kronos-t125eds/montagem.json) e conferido na v2 (acervo/modelagem/scythe-kronos-t125eds-v2/montagem.json: 13.944); fundo da borda (r ≥ 16 mm) da roda a 13.943 mm acima do fundo da ponta (a ponta em 0); a faixa é ±0,12')),
});
