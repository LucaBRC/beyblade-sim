// claude---(leva-v2-b) Rock Leone 145WB v2: o STL do dono (Rock Leone.stl) com as 5 peças da v1 (cada corpo é cópia exata do dump 3DS:
// acervo/modelagem/rock-leone-145wb-v2/identificacao.json);
// entra como bey à parte, com o glb pintado pelo brinquedo real e o emblema da face (acervo/modelagem/rock-leone-145wb-v2). A v1 (rock-leone-145wb) fica.
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'rock-leone-145wb-v2',
  nome: 'Rock Leone 145WB v2',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Rock_Leone_145WB', 'Type=Defense (infobox)'),
  pecas: { face: 'leone', clearWheel: 'leone', metalWheel: 'rock', track: '145', tip: 'wb' },
  // claude---(leva-v2-b) o mesmo hR da v1 (a v2 repete as peças e só muda o glb pintado). A montagem do STL do dono dá 15.347 mm
  // (acervo/modelagem/rock-leone-145wb-v2/montagem.json: fundo da borda, r ≥ 16 mm, acima do fundo da ponta); a faixa da v1 vem abaixo, e o medido fica como
  // achado sobre ela.
  alturaDaRoda: faixaMm(14.5, 17.0, fonte('stl', 'Rock_Leone.STL', 'dá 14,5; o 145 sugere ~17')),
});
