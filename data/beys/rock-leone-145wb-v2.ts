// claude---(leva-v2-b) Rock Leone 145WB v2: o STL do dono (Rock Leone.stl) com as 5 peças da v1 (cada corpo é cópia exata do dump 3DS: acervo/modelagem/rock-leone-145wb-v2/identificacao.json);
// entra como bey à parte, com o glb pintado pelo brinquedo real e o emblema da face (acervo/modelagem/rock-leone-145wb-v2). A v1 (rock-leone-145wb) fica.
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'rock-leone-145wb-v2',
  nome: 'Rock Leone 145WB v2',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Rock_Leone_145WB', 'Type=Defense (infobox)'),
  pecas: { face: 'leone', clearWheel: 'leone', metalWheel: 'rock', track: '145', tip: 'wb' },
  alturaDaRoda: faixaMm(15.227, 15.467, fonte('stl', 'montagem do STL do dono (acervo/modelagem/rock-leone-145wb-v2/montagem.json)',
    'montagem do STL do dono (acervo/modelagem/rock-leone-145wb-v2/montagem.json); a v1 não tem STL montado e estima o hR pelo encaixe ponta × track; fundo da borda (r ≥ 16 mm) da roda a 15.347 mm acima do fundo da ponta (a ponta em 0); a faixa é ±0,12')),
});
