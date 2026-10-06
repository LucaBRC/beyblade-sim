// claude---(integra-assets) Twisted Tempo 145WD (Takara: Basalt Horogium 145WD, BB-104; Hybrid Wheel System), do STL do dono
// (acervo/modelagem/twisted-tempo-145wd).
// Massas da Fandom (04-10-2026): face 1,0 + Energy Ring Tempo 2,7 + Twisted 47,6 + 145 1,4 + WD 0,8 = 53,5 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'twisted-tempo-145wd',
  nome: 'Twisted Tempo 145WD',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Twisted_Tempo_145WD', 'Type=Defense (infobox: Hybrid Wheel System, Metal Masters)'),
  pecas: { face: 'tempo', clearWheel: 'tempo', metalWheel: 'twisted', track: '145', tip: 'wd' },
  alturaDaRoda: faixaMm(14.485, 14.725, fonte('stl', 'montagem do STL do dono (acervo/modelagem/twisted-tempo-145wd/ficha.json, hR_mm)',
    'menor fundo da roda a r ≥ 16 mm a 14,605 mm do fundo da ponta (altura total 27,438 mm); a faixa é ±0,12')),
});
