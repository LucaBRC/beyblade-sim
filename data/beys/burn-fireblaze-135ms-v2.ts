// claude---(leva-v2-b) Burn Fireblaze 135MS v2: o STL do dono (Burn Fireblaze.stl) com as 5 peças da v1 (cada corpo é cópia exata do dump 3DS: acervo/modelagem/burn-fireblaze-135ms-v2/identificacao.json);
// entra como bey à parte, com o glb pintado pelo brinquedo real e o emblema da face (acervo/modelagem/burn-fireblaze-135ms-v2). A v1 (burn-fireblaze-135ms) fica.
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'burn-fireblaze-135ms-v2',
  nome: 'Burn Fireblaze 135MS v2',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Burn_Fireblaze_135MS', 'Type=Stamina (infobox)'),
  pecas: { face: 'fireblaze', clearWheel: 'fireblaze', metalWheel: 'burn', track: '135', tip: 'ms' },
  alturaDaRoda: faixaMm(16.534, 16.774, fonte('stl', 'montagem do STL do dono (acervo/modelagem/burn-fireblaze-135ms-v2/montagem.json)',
    'montagem do STL do dono (acervo/modelagem/burn-fireblaze-135ms-v2/montagem.json); a v1 não tem STL montado e estima o hR pelo encaixe ponta × track; fundo da borda (r ≥ 16 mm) da roda a 16.654 mm acima do fundo da ponta (a ponta em 0); a faixa é ±0,12')),
});
