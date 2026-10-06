// claude---(integra-assets) Wing Pegasis 90WF (Takara BB-121; Hasbro: Wing Pegasus 90WF; 4D System), do STL do dono (acervo/modelagem/wing-pegasis-90wf). Roda,
// track e ponta são as malhas do dump; Energy Ring e face, as do Big Bang Pegasis.
// Massas da ficha (Fandom e WBO, 04-10-2026): face 1,0 + Energy Ring Pegasis III 3,2 + Wing 45,1 + 90 0,9 + WF 0,6 = 50,8 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'wing-pegasis-90wf',
  nome: 'Wing Pegasis 90WF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Wing_Pegasus_90WF', 'Type=Attack (ficha: tipo_oficial Attack; 4D System, Metal Fury)'),
  pecas: { face: 'pegasus-iii', clearWheel: 'pegasus-iii', metalWheel: 'wing', track: '90', tip: 'wf' },
  alturaDaRoda: faixaMm(10.147, 10.387, fonte('stl', 'montagem do STL do dono (acervo/modelagem/wing-pegasis-90wf/ficha.json, hR_mm)',
    'menor fundo da roda a r ≥ 16 mm a 10,267 mm do fundo da ponta (altura total 22,257 mm); a faixa é ±0,12')),
});
