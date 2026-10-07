// claude---(integra-assets) Fusion Hades AD145SWD (Takara BB-123; 4D System), do STL do dono (acervo/modelagem/fusion-hades-ad145swd).
// Massas da Fandom (04-10-2026): face 1,0 + Energy Ring Hades 3,2 + Fusion 44,1 + AD145 2,8 + SWD 0,8 = 51,9 g
import { bey, faixaMm, fonte, mm } from '../../src/content/autoria.ts';

export default bey({
  id: 'fusion-hades-ad145swd',
  nome: 'Fusion Hades AD145SWD',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Fusion_Hades_AD145SWD', 'Type=Balance (infobox: 4D System, Metal Fury)'),
  pecas: { face: 'hades', clearWheel: 'hades', metalWheel: 'fusion', track: 'ad145', tip: 'swd' },
  // claude---(integra-assets) peças assentadas pela montagem do STL (cubo da roda fechado)
  trackSobARoda: mm(9.183, fonte('stl',
    'montagem do STL do dono (acervo/modelagem/fusion-hades-ad145swd), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  clearWheelSobARoda: mm(-3.985, fonte('stl',
    'montagem do STL do dono (acervo/modelagem/fusion-hades-ad145swd), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  faceSobARoda: mm(-0.188, fonte('stl',
    'montagem do STL do dono (acervo/modelagem/fusion-hades-ad145swd), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  alturaDaRoda: faixaMm(14.370, 14.610, fonte('stl', 'montagem do STL do dono (acervo/modelagem/fusion-hades-ad145swd/ficha.json, hR_mm)',
    'fundo do frame de borracha (r ≥ 16 mm) a 14,49 mm do fundo da ponta; a faixa é ±0,12')),
  // claude---(modos-malhas) Balance (pose do STL: metal em cima, borracha embaixo) e Defense (Fandom, https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Fusion:
  // "In Defense Mode, the Rubber Frame is positioned on top, allowing more rubber contact and shock absorption"): os frames trocam de lugar.
  // aproximação: só translação (cada frame mantém a própria altura); o fundo da roda continua a 14,49 mm, então o hR é o mesmo
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'balance', nome: 'Balance', descricao: 'Frame de metal redondo em cima, frame de borracha embaixo.' },
    { id: 'defesa', nome: 'Defesa', geometriaDaRoda: 'mw-fusion-defesa',
      descricao: 'Frames trocados, borracha em cima: mais contato de borracha. Na peça real: absorção de choque.' },
  ],
});
