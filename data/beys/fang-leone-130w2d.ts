// claude---(assets-l1a) Fang Leone 130W2D (Takara BB-106; 4D System), do STL do dono (acervo/modelagem/fang-leone-130w2d).
// Massas da Fandom (wikitext pela API do MediaWiki, 04-10-2026): face 1,0 + Energy Ring 3,0 + Fang 39,2 + 130 1,3 + W2D 0,8 = 45,3 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'fang-leone-130w2d',
  nome: 'Fang Leone 130W2D',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Fang_Leone_130W2D',
    'Type=Defense, SpinDirection=Right-Spin (infobox, wikitext pela API do MediaWiki, 04-10-2026)'
  ),
  pecas: { face: 'leone-ii', clearWheel: 'leone-ii', metalWheel: 'fang', track: '130', tip: 'w2d' },
  // aproximação: o assento do jogo põe o track 0,29 mm acima da posição do STL do dono (5,590 contra 5,301 mm), a Energy Ring 0,15 acima (17,073
  // contra 16,920) e a face 0,14 (13,087 contra 12,951); a roda e a ponta batem. Arredondado para o assento: o track tem 1,3 g e a ring 3,0 g, e
  // 0,29 mm em 1,3 g move o centro de massa do bey em 0,01 mm
  // o hR da montagem do STL: fundo da roda (borda r ≥ 16 mm) a 14,007 mm do fundo da ponta (acervo/modelagem/fang-leone-130w2d/montagem.json); a faixa é ±0,12
  alturaDaRoda: faixaMm(13.887, 14.127, fonte('stl', 'montagem do STL do dono (acervo/modelagem/fang-leone-130w2d/montagem.json)',
    'fundo do MW_Fang em z 15,247 e da ponta em 1,240: 14,007 mm')),
  // claude---(modos-malhas) Defense (pose da malha) e Counter (Fandom, https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Fang: "in Defense Mode the hollow
  // side of the Metal Frame faces downwards ... In Counter Mode, the hollow side faces up, revealing claws"). A malha é a Defense: por baixo, um vão
  // anular em r 15–21 mm sob a laje de z 6,0–7,4, com a borda cheia em r 22–23 até z 0,25.
  // aproximação: a roda é uma peça só (STL do dono e dump); a divisa frame × core é a parede interna da malha, r 14,21 mm (z 2,5–7,0). O frame
  // gira 180° dentro da própria caixa (0–9,785 mm), então o fundo da roda e o hR não mudam
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'defesa', nome: 'Defesa', descricao: 'Frame com o lado oco para baixo: contatos arredondados.' },
    { id: 'counter', nome: 'Counter', geometriaDaRoda: 'mw-fang-counter',
      descricao: 'Frame virado, lado oco para cima: garras à mostra. Na peça real: ataque Smash.' },
  ],
});
