// claude---(integra-assets) Mercury Anubis 85XF (Hasbro B-166; Takara: Mercury Anubius; Hybrid Wheel System), do STL do dono
// (acervo/modelagem/mercury-anubis-85xf).
// Massas da ficha (Fandom e WBO, 04-10-2026): face 1,0 + Energy Ring 2,9 + Mercury 29,0 + 85 0,86 + XF 0,68 = 34,44 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'mercury-anubis-85xf',
  nome: 'Mercury Anubis 85XF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Mercury_Anubis_85XF', 'Type=Attack (ficha: tipo_oficial Attack; Hybrid Wheel System, Metal Masters)'
  ),
  pecas: { face: 'anubius', clearWheel: 'anubius', metalWheel: 'mercury', track: '85', tip: 'xf' },
  alturaDaRoda: faixaMm(10.716, 10.956, fonte('stl', 'montagem do STL do dono (acervo/modelagem/mercury-anubis-85xf/ficha.json, hR_mm)',
    'menor fundo da roda a r ≥ 16 mm a 10,836 mm do fundo da ponta (altura total 22,989 mm); a faixa é ±0,12')),
});
