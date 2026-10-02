// claude---(dados-slice)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'es',
  nome: 'Performance Tip ES (Eternal Sharp)',
  massa: g(1.0, fonte('fandom', 'Performance Tip ES (Eternal Sharp): https://beyblade.fandom.com/wiki/Performance_Tip_-_Eternal_Spike', 'Beywiki também dá 1,0 g (Flame_Libra_T125ES)')),
  geometria: 'bo-es',
  forma: 'afiada',
  raio: faixaMm(0.5, 1.0, fonte('estimativa', 'dump: r ≈ 0,7 mm no fundo')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')), // claude---(arcade)
  solta: true,
  // claude---(content-1b) eixo interno da ponta solta (divergência 1 do plano 1B)
  atritoInterno: faixa(0.05, 0.30, fonte('literatura', 'POM × PA, eixo sem rolamento')),
  raioInterno: faixaMm(0.5, 1.5, fonte('estimativa', 'eixo metálico da ES')),
});
