// claude---(leva-dump-combos) Peças que entram em data/ sem um bey de fábrica (o combo não fecha: falta a ponta ou o track, em nenhuma fonte), só para a Oficina.
// Combos: Jade Jupiter S130RB (falta a ponta RB), Dark Gasher CH120SF (falta o track CH120; a ponta SF entra) e Earth Virgo GB145BS (faltam o GB145 e a BS).
// Duas listas de testes pedem que toda peça tenha um bey de origem; cada uma lê esta lista para as órfãs, que continuam checadas uma a uma
// (tests/content/oficina-pecas.test.ts exige que a lista seja exatamente o conjunto das órfãs; catalogo.test.ts, que só as faixas da ponta SF fiquem sem uso).
export const SEM_BEY_LEVA_DUMP_COMBOS: Readonly<Record<'face' | 'clearWheel' | 'metalWheel' | 'track' | 'tip', readonly string[]>> = {
  face: ['gasher', 'jupiter', 'virgo'],
  clearWheel: ['gasher', 'jupiter', 'virgo'],
  metalWheel: ['jade'],
  track: ['s130'],
  tip: ['sf'],
};
