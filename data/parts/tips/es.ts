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
  raioGiro: faixaMm(0.05, 0.3, fonte('estimativa', 'raio efetivo do atrito de giro')),
  solta: true,
});
