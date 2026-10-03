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
};

export const VOLUME_CHOQUE = {
  leve: { min: 0.2, max: 0.4 },
  medio: { min: 0.4, max: 0.7 },
  forte: { min: 0.7, max: 0.9 },
  fortissimo: { min: 0.9, max: 1.0 },
};

export const COOLDOWN = {
  parede: 0.12, // s (10 ticks a 2000Hz = 0.005s? Não, contato roda a cada 10 ticks = 0.005s, mas a batida de parede longa faz repetições. Cooldown 0.12s)
  choque: 0.03, // s
};

export const SFX_CHOQUE = {
  leve: ['bey_hit_mm_soft', 'impacto_leve'] as const,
  medio: ['bey_hit_mm_mid', 'impacto_medio_1', 'impacto_medio_2', 'impacto_medio_3'] as const,
  forte: ['bey_hit_mm_hard', 'impacto_forte'] as const,
  fortissimo: ['bey_hit_mm_hard', 'impacto_fortissimo', 'faisca'] as const,
};

export const SEQUENCIA_CONTAGEM = {
  preLancamento: 'sy_count321', // Apenas registro
  lancamento: 'sy_count0'
};
