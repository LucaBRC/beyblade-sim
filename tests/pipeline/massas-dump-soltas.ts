// claude---(leva-dump-soltas)
// Peças da leva dump-soltas (Fandom, as mesmas de data/parts; wikitext pela API do MediaWiki, 06-10-2026) e o que os testes de lista somam por ela.
/** Massa real de cada peça, g. */
export const MASSA_DUMP_SOLTAS: Record<string, number> = {
  'fo-crown': 1.0, 'fo-gil': 1.0, 'fo-fox': 1.0, 'fo-ionis': 1.0, 'fo-orso': 1.0,
  'cw-crown': 3.1, 'cw-gil': 2.7, 'cw-fox': 3.1, 'cw-ionis': 2.8, 'cw-orso': 3.1,
  'mw-divine': 30.5, 'mw-forbidden': 31.7, 'tr-tr145': 3.5, 'bo-f': 0.6, 'bo-fb': 0.6,
  // versão do dump do L-Drago Destructor: Metal Frame 37,9 g e 4D Core 5,8 g (Fandom, Fusion Wheel - L-Drago Destructor)
  'cw-destructor-dump': 5.8, 'mw-l-drago-destructor-dump': 37.9,
};

/** Peças com contorno gerado (rodas de metal, clear wheels e tracks) desta leva. */
export const CONTORNOS_DUMP_SOLTAS: readonly string[] = Object.keys(MASSA_DUMP_SOLTAS).filter((id) => /^(mw|cw|tr)-/.test(id)).sort();

/** Os beys novos desta leva. */
export const BEYS_DUMP_SOLTAS: readonly string[] = [
  'divine-crown-tr145d', 'divine-fox-90w2d', 'forbidden-ionis-130d', 'forbidden-ionis-ed145fb', 'ray-gil-100rsf', 'rock-orso-d125b',
];

/** Peças desta leva sem bey de fábrica (peças soltas, só na Oficina): por encaixe. A F falta um combo confirmado com peças do jogo; as do L-Drago Destructor do dump ficam como alternativas. */
export const PECAS_SEM_BEY: Partial<Record<'face' | 'clearWheel' | 'metalWheel' | 'track' | 'tip', readonly string[]>> = {
  clearWheel: ['destructor-dump'], metalWheel: ['l-drago-destructor-dump'], tip: ['f'],
};

/** Prefixos das chaves de faixa que ninguém usa por causa disso (o catálogo as marca "sem uso"). */
export const CHAVES_SEM_BEY: readonly string[] = ['tips.f.'];
