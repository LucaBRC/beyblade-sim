// claude---(dados-slice)
import { faixa, faixaGraus, fisica, fonte } from '../src/content/autoria.ts';
import arcade from './arcade.ts'; // claude---(catalogo)
import type { Faixa } from '../src/content/autoria.ts';

// claude---(content-1b) um par de materiais: atrito de Coulomb e restituição normal
const par = (atrito: Faixa, restituicao: Faixa, escoamento?: Faixa) => (escoamento ? { atrito, restituicao, escoamento } : { atrito, restituicao });
// claude---(restituicao-velocidade) acima da velocidade de escoamento o choque deforma e quica menos:
// e ∝ (vY/v)^(1/4) (Johnson 1985, Contact Mechanics, §11.4). Metais: vY de centímetros a decímetros por segundo
const escoamentoMetal = faixa(0.02, 0.3, fonte('literatura', 'Johnson 1985, Contact Mechanics §11.4', 'vY de metais, ordem de grandeza; liga de zinco é mais mole que aço'));
const escoamentoPlastico = faixa(0.05, 0.5, fonte('estimativa', 'plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza'));
const borracha = {
  atrito: faixa(0.6, 1.2, fonte('literatura', 'atrito de Coulomb borracha × plástico/metal, seco')),
  restituicao: faixa(0.1, 0.4, fonte('estimativa', 'borracha amortece o impacto; ordem de grandeza')),
};

export default fisica({
  // claude---(ar-geometrico) disco liso de Cochran (src/content/arrasto-ar.ts) × este multiplicador de lâminas e borda
  arFormato: faixa(1, 8, fonte('design', 'multiplicador de formato sobre o disco liso (limite inferior)', 'sem medida: lâminas e borda; a calibração escolhe')),
  restituicao: faixa(0.1, 0.4, fonte('estimativa', 'plástico e borracha contra a tigela')),
  anguloTransicaoFlat: faixaGraus(1, 3, fonte('estimativa', 'inclinação em que a flat apoia só na borda')),
  lancadorRpm: arcade.lancador.rpmMax, // claude---(catalogo) a fonte de verdade é data/arcade.ts (faixaRpm 4000–5500, WBO)
  // claude---(content-1b) seis pares de materiais (chaves de ChavePar em src/sim/materiais.ts)
  materiais: {
    'metal-metal': par(
      faixa(0.2, 0.5, fonte('literatura', 'atrito de Coulomb aço × aço, seco')),
      faixa(0.3, 0.7, fonte('estimativa', 'choque de aço duro; ordem de grandeza')),
      escoamentoMetal,
    ),
    'metal-plastico': par(
      faixa(0.2, 0.45, fonte('literatura', 'aço × ABS/POM')),
      faixa(0.3, 0.6, fonte('literatura', 'aço × ABS/POM')),
      escoamentoPlastico,
    ),
    'plastico-plastico': par(
      faixa(0.25, 0.5, fonte('literatura', 'atrito de Coulomb ABS × ABS/POM, seco')),
      faixa(0.3, 0.6, fonte('estimativa', 'plástico duro contra plástico duro; ordem de grandeza')),
      escoamentoPlastico,
    ),
    'metal-borracha': par(borracha.atrito, borracha.restituicao),
    'plastico-borracha': par(borracha.atrito, borracha.restituicao),
    'borracha-borracha': par(borracha.atrito, borracha.restituicao),
  },
});
