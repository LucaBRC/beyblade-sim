// claude---(leva-dump-combos) Massas (Fandom, as de data/parts) e exceções por peça das malhas da leva dump-combos: Samurai Ifrit, Bakushin Susanow,
// Counter Leone, Jade Jupiter, Dark Gasher e Earth Virgo. Cada exceção vale só para a peça e leva `aproximação:` (regra 9 de docs/agentes/LEIA-ME.md).
export const MASSA_LEVA_DUMP_COMBOS: Record<string, number> = {
  'fo-susanow': 1.0, 'cw-susanow': 3.3, 'mw-bakushin': 32.3,
  'fo-ifrit': 1.2, 'mw-ifrit': 30.4, 'cw-samurai': 5.4, 'tr-w145': 2.2, 'bo-cf': 2.5,
  'mw-counter': 29.2,
  'fo-jupiter': 1.0, 'cw-jupiter': 3.1, 'mw-jade': 39.2, 'tr-s130': 3.3,
  'fo-gasher': 1.0, 'cw-gasher': 3.1, 'bo-sf': 0.6,
  'fo-virgo': 1.0, 'cw-virgo': 2.8,
};

/** Teto de densidade (g/cm³) só destas peças (o padrão é 7,5 no metal e 1,6 no plástico). */
export const TETO_DENSIDADE_LEVA_DUMP_COMBOS: Record<string, number> = {
  // aproximação: medido 7,74 g/cm³ (32,3 g em 4,172 cm³), teto 7,5. A malha MW_Bakushin do dump tem ~13% menos volume que o zamak (~6,6 g/cm³) pede, como a
  // Fang (7,88) e o Diablo (7,75); o sim usa a massa da Fandom e só a forma, que é a da peça
  'mw-bakushin': 7.8,
  // aproximação: medido 8,87 g/cm³ (39,2 g em 4,419 cm³), teto 7,5. A Jade é 4D: frame com 4 bolas de aço nos trilhos (aço 7,85) e core de zamak, numa malha
  // só (MW_Jade) que não tem o volume das bolas dentro do frame; o sim usa a massa da Fandom (core 16,87 + frame 22,28 na Beywiki) e só a forma
  'mw-jade': 8.95,
};
