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
