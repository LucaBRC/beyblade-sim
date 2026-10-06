// claude---(integra-assets) Beat Lynx TH170WD (Takara BB-109; 4D System), do STL do dono (acervo/modelagem/beat-lynx-th170wd).
// Massas da Fandom (04-10-2026): face 1,0 + Energy Ring Lynx 3,0 + Beat 38,6 + TH170 4,4 + WD 0,8 = 47,8 g
import { bey, faixaMm, fonte, mm } from '../../src/content/autoria.ts';

export default bey({
  id: 'beat-lynx-th170wd',
  nome: 'Beat Lynx TH170WD',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Beat_Lynx_TH170WD', 'Type=Balance (infobox: 4D System, Metal Fury)'),
  pecas: { face: 'lynx', clearWheel: 'lynx', metalWheel: 'beat', track: 'th170', tip: 'wd' },
  // claude---(integra-assets) peças assentadas pela montagem do STL (cubo da roda fechado)
  clearWheelSobARoda: mm(-1.704, fonte('stl',
    'montagem do STL do dono (acervo/modelagem/beat-lynx-th170wd), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  faceSobARoda: mm(2.317, fonte('stl', 'montagem do STL do dono (acervo/modelagem/beat-lynx-th170wd), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  alturaDaRoda: faixaMm(19.129, 19.369, fonte('stl', 'montagem do STL do dono (acervo/modelagem/beat-lynx-th170wd/ficha.json, hR_mm)',
    'menor fundo da roda a r ≥ 16 mm a 19,249 mm do fundo da ponta (altura total 30,193 mm); a faixa é ±0,12')),
});
