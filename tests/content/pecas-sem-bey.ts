// claude---(juntar-6) Lista única das peças que entram em data/ sem um bey de fábrica (só para a Oficina), com um bloco por leva.
// Duas listas de testes pedem que toda peça tenha um bey de origem; cada uma lê SEM_BEY para as órfãs, que continuam checadas uma a uma
// (tests/content/oficina-pecas.test.ts exige que SEM_BEY seja exatamente o conjunto das órfãs; catalogo.test.ts, que só as faixas da ponta SF fiquem sem uso).
// Leva nova: acrescente um bloco SEM_BEY_LEVA_<NOME> e some-o em BLOCOS.
type Encaixe = 'face' | 'clearWheel' | 'metalWheel' | 'track' | 'tip';
type Lista = Readonly<Record<Encaixe, readonly string[]>>;

// claude---(leva-dump-combos) Combos que não fecham: Jade Jupiter S130RB (falta a ponta RB), Dark Gasher CH120SF (falta o track CH120;
// a ponta SF entra) e Earth Virgo GB145BS (faltam o GB145 e a BS).
export const SEM_BEY_LEVA_DUMP_COMBOS: Lista = {
  face: ['gasher', 'jupiter', 'virgo'],
  clearWheel: ['gasher', 'jupiter', 'virgo'],
  metalWheel: ['jade'],
  track: ['s130'],
  tip: ['sf'],
};

// claude---(leva-rex-serpent) Cyclone Herculeo: o combo oficial usa uma ponta que o jogo não tem, então o face, o clear wheel e a roda entram só pela Oficina.
export const SEM_BEY_LEVA_REX_SERPENT: Lista = {
  face: ['herculeo'],
  clearWheel: ['herculeo'],
  metalWheel: ['cyclone'],
  track: [],
  tip: [],
};

const BLOCOS: readonly Lista[] = [SEM_BEY_LEVA_DUMP_COMBOS, SEM_BEY_LEVA_REX_SERPENT]; // claude---(juntar-6)
const ENCAIXES: readonly Encaixe[] = ['face', 'clearWheel', 'metalWheel', 'track', 'tip'];

/** A união dos blocos, por encaixe. */
export const SEM_BEY: Lista = Object.fromEntries(ENCAIXES.map((e) => [e, BLOCOS.flatMap((b) => b[e])])) as unknown as Lista; // claude---(juntar-6)
