// claude---(leva-thingiverse) Massas (as de data/parts) e exceções por peça das 16 peças do Thingiverse. Cada exceção vale só para a
// peça e leva `aproximação:` (regra 9 de docs/agentes/LEIA-ME.md). Peça solta: nenhum bey de fábrica a usa (vai para a Oficina).
export const MASSA_THINGIVERSE: Record<string, number> = {
  'tr-160': 2.1, 'tr-sr200': 3.3,
  'bo-bsf': 1.2, 'bo-bwd': 1.0, 'bo-gf': 0.8, 'bo-sb': 0.6, 'bo-wsf': 0.7, 'bo-lrf': 0.8, 'bo-cf-thingiverse': 2.5, 'bo-pf-thingiverse': 0.64,
  'mw-clay': 6.0, 'mw-cyber': 29.46, 'mw-khaosx': 36.5, 'mw-mad': 6.0,
  'cw-gemios': 2.3, 'cw-pisces': 2.7,
};

/**
 * Piso de densidade (g/cm³) só destas rodas. Não é arredondamento: Clay e Mad são Light Wheels de PLÁSTICO (Beywiki, Light_Wheel; Fandom:
 * "uses plastic instead of metal"), com 6 g contra os 30 a 47 g das de zamak; o piso do plástico é 0,7. Medido: Clay 1,34 g/cm³
 * (6,0 g em 4,474 cm³, voxel), Mad 0,85 (6,0 g em 7,087 cm³).
 */
export const PISO_THINGIVERSE: Record<string, number> = { 'mw-clay': 0.7, 'mw-mad': 0.7 };

/** Peças soltas (sem bey de fábrica) por encaixe da Oficina: a grade as mostra, sem bey de origem. */
export const PECAS_SEM_BEY_THINGIVERSE: Record<string, readonly string[]> = {
  track: ['160', 'sr200'],
  tip: ['bsf', 'bwd', 'gf', 'sb', 'wsf', 'lrf', 'cf-thingiverse', 'pf-thingiverse'],
  metalWheel: ['clay', 'khaosx', 'mad'], // claude---(combos-extras) a Cyber saiu: o Cyber Pegasus 105F a usa
  clearWheel: ['gemios', 'pisces'],
};

/** Contornos gerados (rodas, clear wheels e tracks) das peças da leva: ponta não tem contorno. */
export const CONTORNOS_THINGIVERSE: readonly string[] = Object.keys(MASSA_THINGIVERSE).filter((id) => /^(mw|cw|tr)-/.test(id));

/** Chaves do catálogo (faixas calibráveis) das pontas soltas: sem bey, nenhuma faixa é usada. */
export const CHAVES_SEM_BEY_THINGIVERSE: readonly string[] = PECAS_SEM_BEY_THINGIVERSE.tip!.map((id) => `tips.${id}.`);
