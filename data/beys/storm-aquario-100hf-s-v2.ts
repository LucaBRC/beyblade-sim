// claude---(leva-v2-a) storm-aquario-100hf-s-v2: o Storm Aquario pelo STL do dono (Storm Aquario .stl, Osatoikpoo, acervo/modelagem/storm-aquario-100hf-s-v2),
// a única v2 com a
// geometria realmente diferente do dump (5 de 5 corpos sem par): as 5 peças são novas (-v2), com a massa e a fonte das da v1. A ponta está no modo S do HF/S (o
// do STL).
// tipo oficial: ataque (http://wiki.worldbeyblade.org/index.php?title=Wind_Aquario_100HF/S): a página é a do combo da
// Takara, Wind Aquario, com a Light Wheel Wind; este é o combo Hasbro, com a roda Storm (Fandom, Storm_Aquario_100HF/S: Attack)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-aquario-100hf-s-v2',
  nome: 'Storm Aquario 100HF/S v2',
  sentido: 'direita', // Fandom (Storm_Aquario_100HF/S): Right-Spin
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Aquario_100HF/S', 'Type=Attack (infobox)'),
  pecas: { face: 'aquario-v2', clearWheel: 'aquario-v2', metalWheel: 'storm-aquario-v2', track: '100-aquario-v2', tip: 'hf-s-v2' },
  // claude---(modos-motor) HF/S: o modo 0 é o Spike (o STL do dono está no modo S); o Hole Flat é a variante `hf` da ponta (Fandom,
  // Performance_Tip_-_Hole_Flat/Spike: "The tip can be changed in between battles, from Hole Flat to Spike")
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 's', nome: 'Spike', descricao: 'Ponta Spike, afiada. Na peça real: mais stamina (4) e defesa (2) que ataque (1).' },
    { id: 'hf', nome: 'Hole Flat', ponta: 'hf', descricao: 'Ponta Hole Flat, plana. Na peça real: mais ataque (4) que stamina (3).' },
  ],
  alturaDaRoda: faixaMm(15.427, 15.667, fonte('stl', 'montagem do STL do dono (acervo/modelagem/storm-aquario-100hf-s-v2/medidas-montagem.json)',
    'menor fundo da roda a r ≥ 16 mm a 15,547 mm do fundo da ponta; a faixa é ±0,12 (a v1 usava a estimativa 14,98 a 15,57)')),
});
