// claude---(dados-slice)
import { faixa, faixaGraus, faixaRpm, fisica, fonte } from '../src/content/autoria.ts';

export default fisica({
  arK1: faixa(1e-7, 1e-6, fonte('estimativa', 'arrasto linear do ar; ordem de grandeza')),
  arK2: faixa(0, 2e-9, fonte('estimativa', 'arrasto quadrático do ar; ordem de grandeza')),
  restituicao: faixa(0.1, 0.4, fonte('estimativa', 'plástico e borracha contra a tigela')),
  anguloTransicaoFlat: faixaGraus(1, 3, fonte('estimativa', 'inclinação em que a flat apoia só na borda')),
  lancadorRpm: faixaRpm(4000, 5500, fonte('wbo', 'tacômetro laser WBO; pesquisa-codex')),
});
