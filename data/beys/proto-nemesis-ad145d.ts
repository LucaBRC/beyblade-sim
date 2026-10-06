// claude---(integra-assets) Proto Nemesis AD145D (Hasbro B-156, Hybrid Wheel System; o Takara BB-120 Prototype Nemesis é 4D), do STL do dono
// (acervo/modelagem/proto-nemesis-ad145d).
// Massas da Fandom (04-10-2026): face 1,0 + anel azul 3,3 + Proto 29,5 + AD145 2,8 + D 0,7 = 37,3 g
import { bey, faixaMm, fonte, mm } from '../../src/content/autoria.ts';

export default bey({
  id: 'proto-nemesis-ad145d',
  nome: 'Proto Nemesis AD145D',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Proto_Nemesis_AD145D',
    'Type=Defense (a caixa diz Balance, que a página aponta como erro; Prototype_Nemesis: "is a Defense Type Beyblade")'
  ),
  pecas: { face: 'nemesis-x', clearWheel: 'nemesis-x', metalWheel: 'proto', track: 'ad145', tip: 'd' },
  // claude---(integra-assets) peças assentadas pela montagem do STL (cubo da roda fechado)
  clearWheelSobARoda: mm(4.132, fonte('stl',
    'montagem do STL do dono (acervo/modelagem/proto-nemesis-ad145d), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  faceSobARoda: mm(3.501, fonte('stl', 'montagem do STL do dono (acervo/modelagem/proto-nemesis-ad145d), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  alturaDaRoda: faixaMm(17.078, 17.318, fonte('stl', 'montagem do STL do dono (acervo/modelagem/proto-nemesis-ad145d/ficha.json, hR_mm)',
    'menor fundo da roda de metal a r ≥ 16 mm a 17,198 mm do fundo da ponta (altura total 26,698 mm); o anel azul fica 4,13 mm abaixo dele; a faixa é ±0,12')),
});
