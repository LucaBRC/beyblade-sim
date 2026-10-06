// claude---(leva-v2-b) Earth Eagle 145WD v2: o STL do dono (Earth Eagle.stl) com as 5 peças da v1 (cada corpo é cópia exata do dump 3DS: acervo/modelagem/earth-eagle-145wd-v2/identificacao.json);
// entra como bey à parte, com o glb pintado pelo brinquedo real e o emblema da face (acervo/modelagem/earth-eagle-145wd-v2). A v1 (earth-eagle-145wd) fica.
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'earth-eagle-145wd-v2',
  nome: 'Earth Eagle 145WD v2',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Earth_Eagle_145WD', 'Type = Balance (infobox; Earth Aquila 145WD, BB-47); a página nota que ele tem números de Stamina'),
  pecas: { face: 'eagle', clearWheel: 'eagle', metalWheel: 'earth', track: '145', tip: 'wd' },
  alturaDaRoda: faixaMm(15.625, 15.865, fonte('stl', 'montagem do STL do dono (acervo/modelagem/earth-eagle-145wd-v2/montagem.json)',
    'montagem do STL do dono (acervo/modelagem/earth-eagle-145wd-v2/montagem.json); a v1 não tem STL montado e estima o hR pelo encaixe ponta × track; fundo da borda (r ≥ 16 mm) da roda a 15.745 mm acima do fundo da ponta (a ponta em 0); a faixa é ±0,12')),
});
