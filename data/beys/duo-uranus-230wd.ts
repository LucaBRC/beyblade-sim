// claude---(integra-assets) Duo Uranus 230WD (Takara BB-121; Hasbro: Duo Ice-Titan 230WD; 4D System), do STL do dono (acervo/modelagem/duo-uranus-230wd).
// Massas da Fandom (04-10-2026): face 1,0 + Energy Ring Uranus 2,4 + Duo 42,3 + 230 4,1 + WD 0,8 = 50,6 g (a página do bey dá 50,5 g)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'duo-uranus-230wd',
  nome: 'Duo Uranus 230WD',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Duo_Uranus_230WD', 'Type=Stamina (infobox: 4D System, Metal Fury)'),
  pecas: { face: 'uranus', clearWheel: 'uranus', metalWheel: 'duo', track: '230', tip: 'wd' },
  alturaDaRoda: faixaMm(22.215, 22.455, fonte('stl', 'montagem do STL do dono (acervo/modelagem/duo-uranus-230wd/ficha.json, hR_mm)',
    'fundo do core (r ≥ 16 mm) a 22,335 mm do fundo da ponta; o frame começa em 25,36; a faixa é ±0,12')),
  // claude---(modos-assets) Stamina e Ataque (Fandom, https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Duo): o frame girado 90° sobre o core, a roda
  // descentrada. Horário e anti-horário
  // dão a mesma roda espelhada; entra o +90° (mw-duo--giro-mais90)
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'stamina', nome: 'Stamina', descricao: 'Frame e core alinhados: roda balanceada, com o centro de massa quase no eixo.' },
    { id: 'ataque', nome: 'Ataque', geometriaDaRoda: 'mw-duo-ataque',
      descricao: 'Frame girado 90° sobre o core: roda descentrada. Na peça real: muito desbalanceada e agressiva.' },
  ],
});
