// claude---(integra-assets) Variares D:D (Takara BB-114; 4D System, dual-spin), do STL do dono (acervo/modelagem/variares-d-d). Fundo 4D (sem track); sem
// Energy Ring: o PC Frame vai no lugar da clear wheel.
// Massas da Fandom (04-10-2026): face 1,0 + roda 43,6 (frame 39,7 + PC Frame 3,9, divididos pelo volume: aproximação) + D:D 5,5 = 50,1 g
import { bey, faixaMm, fonte, mm } from '../../src/content/autoria.ts';

export default bey({
  id: 'variares-d-d',
  nome: 'Variares D:D',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Variares_D:D', 'Type=Defense (infobox: 4D System, Metal Fury, dual-spin)'),
  pecas: { face: 'variares', clearWheel: 'variares-pc', metalWheel: 'variares-frame', tip: 'dd' },
  // claude---(integra-assets) peças assentadas pela montagem do STL (cubo da roda fechado)
  clearWheelSobARoda: mm(1.0, fonte('stl', 'montagem do STL do dono (acervo/modelagem/variares-d-d), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  faceSobARoda: mm(1.949, fonte('stl', 'montagem do STL do dono (acervo/modelagem/variares-d-d), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  alturaDaRoda: faixaMm(16.452, 16.692, fonte('stl', 'montagem do STL do dono (acervo/modelagem/variares-d-d/ficha.json, hR_mm)',
    'fundo do frame de metal (r ≥ 16 mm) a 16,572 mm do fundo da ponta; o PC Frame fica 1,0 mm abaixo dele (15,572, o hR da ficha, que conta o PC); a faixa é ±0,12')),
  // dual-spin (Fandom, Variares_D:D: SpinDirection dual): o lado se escolhe antes do lançamento (tecla K), como o Gravity Destroyer. A ponta também (Fandom,
  // Performance Tip - Delta Drive): Wide Ball (Defesa, a malha do STL), Flat (Ataque) e Sharp (Stamina). 3 pontas × 2 lados = 6 modos. As asas de PC que recuam
  // pelo giro (Fandom, Fusion Wheel - Variares: giro alto = Ataque) não entram: o jogo não troca o contorno da roda pelo giro
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'wide-ball-direita', nome: 'Wide Ball · giro à direita', sentido: 'direita',
      descricao: 'Ponta Wide Ball (a de defesa); roda dual-spin lançada girando para a direita.' },
    { id: 'wide-ball-esquerda', nome: 'Wide Ball · giro à esquerda', sentido: 'esquerda',
      descricao: 'Ponta Wide Ball (a de defesa); roda dual-spin lançada girando para a esquerda.' },
    { id: 'flat-direita', nome: 'Flat · giro à direita', ponta: 'flat', sentido: 'direita',
      descricao: 'Ponta Flat (a de ataque); roda dual-spin lançada girando para a direita.' },
    { id: 'flat-esquerda', nome: 'Flat · giro à esquerda', ponta: 'flat', sentido: 'esquerda',
      descricao: 'Ponta Flat (a de ataque); roda dual-spin lançada girando para a esquerda.' },
    { id: 'sharp-direita', nome: 'Sharp · giro à direita', ponta: 'sharp', sentido: 'direita',
      descricao: 'Ponta Sharp (a de stamina); roda dual-spin lançada girando para a direita.' },
    { id: 'sharp-esquerda', nome: 'Sharp · giro à esquerda', ponta: 'sharp', sentido: 'esquerda',
      descricao: 'Ponta Sharp (a de stamina); roda dual-spin lançada girando para a esquerda.' },
  ],
});
