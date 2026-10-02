// claude---(dados-slice)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'lf',
  nome: 'Performance Tip LF (Left Flat)',
  massa: g(0.7, fonte('fandom', 'Performance Tip LF (Left Flat): https://beyblade.fandom.com/wiki/Performance_Tip_-_Left_Flat')),
  geometria: 'bo-lf',
  forma: 'flat',
  raio: mm(3.0, fonte('dump-3ds', 'BO_LF', 'raio do fundo')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')), // claude---(arcade)
});
