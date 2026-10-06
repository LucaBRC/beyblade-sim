// claude---(leva-rex-serpent) Massas (g, Fandom 06-10-2026: as de data/parts) e exceções por peça da leva Nightmare Rex SW145SD,
// Cyclone Herculeo (só peças) e Poison Serpent SW145SD. Cada exceção vale só para a peça e leva `aproximação:` (regra 9 de docs/agentes/LEIA-ME.md).
export const MASSA_LEVA_REX_SERPENT: Record<string, number> = {
  'fo-rex': 1.0, 'cw-rex': 2.73, 'mw-nightmare': 32.81, 'tr-sw145': 4.2,
  'fo-herculeo': 1.0, 'cw-herculeo': 2.8, 'mw-cyclone': 32.6,
  'fo-serpent': 1.0, 'cw-serpent': 2.9, 'mw-poison': 29.8,
};

export const TOLERANCIA_CENTRO_LEVA_REX_SERPENT: Record<string, number> = {}; // nenhuma exceção: a base do Codex saiu da física
