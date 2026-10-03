// claude---(sfx-gemini)
/**
 * ConfiguraÃ§Ã£o dos sons da batalha (volume base, faixas, cooldowns).
 * Puro: sem dependÃªncias de AudioContext, de data/ ou de sim/.
 */

export const VOLUME_BASE = {
  parede: 0.8,
  lancamento: 0.9,
  ringout: 1.0,
  parouGiro: 0.7,
  contagem: 0.9,
};

export const LIMIARES_CHOQUE = {
  leve: 0.026,
  medio: 0.053,
  forte: 0.124,
  fortissimo: 0.162
};

// VariaÃ§Ãµes disponÃ­veis para os choques e borrachas
export const SFX_CHOQUE = {
  leve: ['choque_leve_1', 'choque_leve_2', 'choque_leve_3'],
  medio: ['choque_medio_1', 'choque_medio_2', 'choque_medio_3'],
  forte: ['choque_forte_1', 'choque_forte_2', 'choque_forte_3'],
  fortissimo: ['choque_fortissimo_1', 'choque_fortissimo_2', 'choque_fortissimo_3'],
};

export const SFX_BORRACHA = {
  leve: ['borracha_leve_1', 'borracha_leve_2', 'borracha_leve_3'],
  forte: ['borracha_forte_1', 'borracha_forte_2', 'borracha_forte_3'],
};

// Como o ganho Ã© incorporado na geraÃ§Ã£o final (todos os choques sÃ£o 100% ou perto disso),
// ajustamos para variar pouco, apenas para diversidade dinÃ¢mica.
export const VOLUME_CHOQUE = {
  leve: { min: 0.8, max: 1.0 },
  medio: { min: 0.8, max: 1.0 },
  forte: { min: 0.8, max: 1.0 },
  fortissimo: { min: 0.9, max: 1.0 },
};

export const COOLDOWN = {
  // o contato sai a cada 10 ticks = 5 ms durante batida longa; 0,12 s por bey evita metralhar
  parede: 0.12, // s
  choque: 0.03, // s
};

export const SEQUENCIA_CONTAGEM = {
  // O sim lanÃ§a no tick 0. NÃ£o ligada aqui pois segurar o lanÃ§amento para a contagem
  // (sy_count321 dura 1,271 s a 1,1x de pitch -> ~1,16 s, depois sy_count0) Ã© decisÃ£o do dono.
  preLancamento: 'contagem_321',
  atrasoPre: 1.155, // s
  lancamento: 'contagem_go',
};
