// claude---(integra-assets) Beat Lynx TH170WD (Takara BB-109; 4D System), do STL do dono (acervo/modelagem/beat-lynx-th170wd).
// Massas da Fandom (04-10-2026): face 1,0 + Energy Ring Lynx 3,0 + Beat 38,6 + TH170 4,4 + WD 0,8 = 47,8 g
import { bey, faixaMm, fonte, mm } from '../../src/content/autoria.ts';

// claude---(modos-motor) as duas alturas do TH170 além da de fábrica (17,0 mm, o modo 0)
const URL_BEAT_LYNX = 'https://beyblade.fandom.com/wiki/Beat_Lynx_TH170WD';
const FRASE = `Trivia: "TH170 is the only Spin Track that has a height of 17 millimeters, and to an extent, the only Spin Track that's ` +
  `19.5 and 22 millimeters tall."`;
const alturaDoTrack = (milimetros: number) => mm(milimetros, fonte('fandom', URL_BEAT_LYNX, FRASE));

export default bey({
  id: 'beat-lynx-th170wd',
  nome: 'Beat Lynx TH170WD',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Beat_Lynx_TH170WD', 'Type=Balance (infobox: 4D System, Metal Fury)'),
  pecas: { face: 'lynx', clearWheel: 'lynx', metalWheel: 'beat', track: 'th170', tip: 'wd' },
  // claude---(modos-motor) o TH170 troca de altura entre as batalhas (Fandom, Spin_Track_-_Triple_Height_170: "it can change between 170, 195, and 220
  // heights"):
  // 17,0 / 19,5 / 22,0 mm. O modo 0 é a pose 170, a da malha. Só o track muda de altura: a roda, a clear wheel e a face sobem juntas sobre a ponta (hR + Δ).
  // O PC Frame 90° (Fandom, Fusion_Wheel_-_Beat) NÃO entra: no jogo a `beat` é uma peça só (Core + PC Frame, a malha é o Core), então não há peça à parte.
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'altura-170', nome: 'Altura 170 (17,0 mm)', descricao: 'Track na altura de fábrica (17,0 mm). Na peça real: bom contra ataque e stamina de 145.' },
    { id: 'altura-195', nome: 'Altura 195 (19,5 mm)', alturaDoTrack: alturaDoTrack(19.5),
      descricao: 'Track esticado a 19,5 mm: a roda sobe 2,5 mm sobre a ponta. Na peça real: contra ataque e stamina de 145.' },
    { id: 'altura-220', nome: 'Altura 220 (22,0 mm)', alturaDoTrack: alturaDoTrack(22.0),
      descricao: 'Track esticado a 22,0 mm: a roda sobe 5,0 mm sobre a ponta. Na peça real: para vencer stamina de 230.' },
  ],
  // claude---(integra-assets) peças assentadas pela montagem do STL (cubo da roda fechado)
  clearWheelSobARoda: mm(-1.704, fonte('stl',
    'montagem do STL do dono (acervo/modelagem/beat-lynx-th170wd), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  faceSobARoda: mm(2.317, fonte('stl', 'montagem do STL do dono (acervo/modelagem/beat-lynx-th170wd), fundo da roda menos fundo da peça na pose de fábrica',
    'o cubo da roda é fechado: o assento por varredura erraria; a posição vem da montagem')),
  alturaDaRoda: faixaMm(19.129, 19.369, fonte('stl', 'montagem do STL do dono (acervo/modelagem/beat-lynx-th170wd/ficha.json, hR_mm)',
    'menor fundo da roda a r ≥ 16 mm a 19,249 mm do fundo da ponta (altura total 30,193 mm); a faixa é ±0,12')),
});
