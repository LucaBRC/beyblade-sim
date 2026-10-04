// claude---(integra-assets) Blitz Striker 100RSF (Takara: Blitz Unicorno 100RSF, BB-117; 4D System), do STL do dono (acervo/modelagem/blitz-striker-100rsf).
// Massas da Fandom (04-10-2026): face 1,0 + Energy Ring Striker II 3,3 + Blitz 43,7 + 100 1,0 + RSF 0,8 = 49,8 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'blitz-striker-100rsf',
  nome: 'Blitz Striker 100RSF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Blitz_Striker_100RSF', 'Type=Attack (infobox: 4D System, Metal Fury)'),
  pecas: { face: 'striker-ii', clearWheel: 'striker-ii', metalWheel: 'blitz', track: '100', tip: 'rsf' },
  alturaDaRoda: faixaMm(10.896, 11.136, fonte('stl', 'montagem do STL do dono (acervo/modelagem/blitz-striker-100rsf/ficha.json, hR_mm)',
    'menor fundo da roda a r ≥ 16 mm a 11,016 mm do fundo da ponta (altura total 23,009 mm); a faixa é ±0,12')),
});
