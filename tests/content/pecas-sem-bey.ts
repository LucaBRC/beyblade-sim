// claude---(juntar-6) Lista única das peças que entram em data/ sem um bey de fábrica (só para a Oficina), com um bloco por leva.
// A Oficina já não exige bey de origem (a regra é montar ao menos um combo, tests/content/oficina-pecas.test.ts); esta lista só diz ao
// catalogo.test.ts quais pontas sem bey têm faixas sem uso, e ao leva-dump-combos.test.ts quais peças são órfãs.
// O Herculeo (leva-rex-serpent) e a ponta F saíram daqui quando o Cyclone Herculeo 105F as juntou num bey.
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

// claude---(metal-pecas) As 6 peças de revolução da saga Metal (pontas BS, MB, RB; tracks DF105, CH120, GB145): nenhum bey de fábrica as usa ainda.
export const SEM_BEY_LEVA_METAL_PECAS: Lista = {
  face: [], clearWheel: [], metalWheel: [], track: ['df105', 'ch120', 'gb145'], tip: ['bs', 'mb', 'rb'],
};

const BLOCOS: readonly Lista[] = [SEM_BEY_LEVA_DUMP_COMBOS, SEM_BEY_LEVA_METAL_PECAS]; // claude---(juntar-6)
const ENCAIXES: readonly Encaixe[] = ['face', 'clearWheel', 'metalWheel', 'track', 'tip'];

/** A união dos blocos, por encaixe. */
export const SEM_BEY: Lista = Object.fromEntries(ENCAIXES.map((e) => [e, BLOCOS.flatMap((b) => b[e])])) as unknown as Lista; // claude---(juntar-6)
