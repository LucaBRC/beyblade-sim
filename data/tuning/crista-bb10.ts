// claude---(estadio-real) claude---(crista-ressalto)
// Padrões da Tornado Ridge do BB-10. Sem estas chaves, `resolver` usaria o meio da faixa (altura 2,25 mm; o dado diz 2,12 mm).
// Em SI (m); precisam estar dentro das faixas de data/estadios/bb10.ts.
export default {
  'estadios.bb10.crista.altura': 0.00212, // WBO (resumo da busca): 2,12 mm
  'estadios.bb10.crista.flancoDentro': 0.0025, // design: subida curta; declive máximo 1,5·2,12/2,5 = 1,27; a faixa vai de 2 a 3 mm
  'estadios.bb10.crista.flancoFora': 0.012, // design: descida longa, 1,5·2,12/12 = 0,265 ≤ 0,28 da tigela; a faixa vai de 11,4 a 20 mm
};
