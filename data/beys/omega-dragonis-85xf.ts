// claude---(integra-assets) Omega Dragonis 85XF (Takara BB-M28; 4D System), do STL do dono (acervo/modelagem/omega-dragonis-85xf).
// Massas da ficha (Fandom e WBO, 04-10-2026): face 1,0 + Energy Ring 2,9 + Omega 37,8 + 85 0,86 + XF 0,68 = 43,24 g
import { bey, faixaMm, fonte, mm } from '../../src/content/autoria.ts';

export default bey({
  id: 'omega-dragonis-85xf',
  nome: 'Omega Dragonis 85XF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Omega_Dragonis_85XF', 'Type=Attack (ficha: tipo_oficial Attack; 4D System, Metal Fury)'),
  pecas: { face: 'dragonis', clearWheel: 'dragonis', metalWheel: 'omega', track: '85', tip: 'xf' },
  // claude---(integra-assets) peças assentadas pela montagem do STL (cubo da roda fechado)
  trackSobARoda: mm(2.698, fonte('stl', 'montagem do STL do dono (acervo/modelagem/omega-dragonis-85xf), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  faceSobARoda: mm(-0.507, fonte('stl', 'montagem do STL do dono (acervo/modelagem/omega-dragonis-85xf), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  alturaDaRoda: faixaMm(8.520, 8.760, fonte('stl', 'montagem do STL do dono (acervo/modelagem/omega-dragonis-85xf/ficha.json, hR_mm)',
    'menor fundo da roda a r ≥ 16 mm a 8,64 mm do fundo da ponta (altura total 22,147 mm); a faixa é ±0,12')),
  // claude---(modos-assets) Assault e Barrage (Fandom, https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Omega): o frame girado sobre o core, cobrindo as
  // escamas.
  // aproximação: o giro de 60° é estimativa da ficha (simetria 3, tabs a 61° dos pinos)
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'assault', nome: 'Assault', descricao: 'Frame cobrindo o vão entre a garra e as escamas.' },
    { id: 'barrage', nome: 'Barrage', geometriaDaRoda: 'mw-omega-barrage', descricao: 'Frame girado sobre o core: passa a cobrir as escamas.' },
  ],
});
