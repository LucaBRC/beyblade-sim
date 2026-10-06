// claude---(beys-lote-a)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'ms',
  nome: 'Performance Tip MS (Metal Sharp / Metal Spike)',
  massa: g(
    1.3,
    fonte(
      'fandom', 'Performance Tip - Metal Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Metal_Spike', 'Beywiki também dá 1,30 g (Burn_Phoenix_135MS)'
    )
  ),
  // aço + plástico: a ponta de aço é a malha MS1 do dump (teste de densidade da peça mista em tests/pipeline/geometrias.test.ts)
  geometria: 'bo-ms',
  forma: 'afiada',
  raio: faixaMm(0.5, 1.0, fonte('estimativa', 'dump BO_MS: ápice e 1º anel em r 0,52, y 0,14; cone de ~45° depois (Beywiki: Tip Angle 45°)',
    'a esfera pelos dois dá 1,02 mm, mas a malha não resolve a ponta; a mesma faixa da ES')),
  // atrito de aço contra o estádio de plástico. aproximação (regra 9): o material do contato continua plástico, porque sai da
  // forma (materialDaPontaDado: só a borracha muda), então a restituição e a rigidez do contato são as de plástico × plástico,
  // e não as de aço × plástico; o sim não tem ponta de metal
  atrito: faixa(0.15, 0.45, fonte('literatura', 'aço × ABS 0,2–0,45 (o mesmo de data/estadios/bb10.ts); aço × PA ~0,15–0,4')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
});
