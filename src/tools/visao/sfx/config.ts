// claude---(sfx-gemini)
/**
 * Configuração dos sons da batalha (volume base, faixas, cooldowns).
 * Puro: sem dependências de AudioContext, de data/ ou de sim/.
 */

export const VOLUME_BASE = {
  parede: 0.8,
  lancamento: 0.9,
  ringout: 1.0,
  parouGiro: 0.7,
  tombou: 0.8,
  vitoria: 1.0,
  torcida: 0.5,
  borracha: 0.9,
  contagem: 0.9,
  giro: 0.5,
  raspao: 0.6,
};

export const VOLUME_CHOQUE = {
  leve: { min: 0.2, max: 0.4 },
  medio: { min: 0.4, max: 0.7 },
  forte: { min: 0.7, max: 0.9 },
  fortissimo: { min: 0.9, max: 1.0 },
};

export const COOLDOWN = {
  // o contato sai a cada 10 ticks = 5 ms durante batida longa; 0,12 s por bey evita metralhar
  parede: 0.12, // s
  choque: 0.03, // s
};

export const SFX_CHOQUE = {
  leve: ['bey_hit_mm_soft', 'impacto_leve'] as const,
  medio: ['bey_hit_mm_mid', 'impacto_medio_1', 'impacto_medio_2', 'impacto_medio_3'] as const,
  forte: ['bey_hit_mm_hard', 'impacto_forte'] as const,
  fortissimo: ['bey_hit_mm_hard', 'impacto_fortissimo', 'faisca'] as const,
};

export const SEQUENCIA_CONTAGEM = {
  // O sim lança no tick 0. Não ligada aqui pois segurar o lançamento para a contagem
  // (sy_count321 dura 1,271 s a 1,1x de pitch -> ~1,16 s, depois sy_count0) é decisão do dono.
  preLancamento: 'sy_count321',
  atrasoPre: 1.155, // s
  lancamento: 'sy_count0',
};

export const GIRO = {
  nominais: [2000, 5000, 8000],
  vozes: ['giro_2000rpm_loop', 'giro_5000rpm_loop', 'giro_8000rpm_loop'] as const,
  taxaMin: 0.35,
  taxaMax: 2.0,
};

export const RASPAO = {
  janelaEspera: 0.04, // 40 ms
  pisoForca: 0.3,
  deslizamentoMax: 1.0, // m/s, p85 é ~0.9
  taxaMin: 0.8,
  taxaMax: 1.3,
  fatorBorracha: 0.7,
};
