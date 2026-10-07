// claude---(integra-assets) Phantom Orion B:D (Takara BB-118; 4D System), do STL do dono (acervo/modelagem/phantom-orion-b-d). Fundo 4D: o B:D faz o papel do
// track (sem track).
// Massas da Fandom (04-10-2026): face 1,0 + Energy Ring Orion 3,0 + Phantom 42,8 + B:D 3,5 = 50,3 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'phantom-orion-b-d',
  nome: 'Phantom Orion B:D',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Phantom_Orion_B:D', 'Type=Stamina (infobox: 4D System, Metal Fury)'),
  pecas: { face: 'orion', clearWheel: 'orion', metalWheel: 'phantom', tip: 'bd' },
  alturaDaRoda: faixaMm(16.919, 17.159, fonte('stl', 'montagem do STL do dono (acervo/modelagem/phantom-orion-b-d/ficha.json, hR_mm)',
    'menor fundo da roda a r ≥ 16 mm a 16,561 mm do fundo da ponta (o frame sozinho começa em 17,04); a folga 0 com o B:D não serve, porque a ponta entra no core; a faixa é ±0,12. aproximação: o assento põe a roda 0,478 mm abaixo da montagem do STL (cubo fechado do Phantom), então o hR entra com 17,039 (16,561 + 0,478) para a roda ficar onde o STL a põe')),
  // claude---(modos-assets) Stamina e Ataque (Fandom, https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Phantom): o frame virado de cabeça para baixo (contorno
  // hexagonal, com dentes).
  // aproximação: a pose do Ataque é o frame do STL virado (ficha.json), sem foto da altura
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'stamina', nome: 'Stamina', descricao: 'Frame na pose de fábrica. Na peça real, é o modo recomendado.' },
    { id: 'ataque', nome: 'Ataque', geometriaDaRoda: 'mw-phantom-ataque',
      descricao: 'Frame virado de cabeça para baixo, pontas à mostra. Na peça real: mais recuo.' },
  ],
});
