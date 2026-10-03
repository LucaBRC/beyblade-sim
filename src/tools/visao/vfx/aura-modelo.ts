// claude---(vfx-gemini)
// Lógica pura da aura de giro, isolada para testes sem Three.js.

/** Opacidade e escala da aura com base no giro normalizado e no multiplicador do look. */
export function auraModelo(giroNormal: number, lookAura: number): { opacidade: number; escala: number } {
  // Abaixo de um piso, a aura some completamente
  if (giroNormal < 0.15 || lookAura <= 0) return { opacidade: 0, escala: 0 };

  // A partir de 0.15, opacidade sobe rápido até 1
  const t = (giroNormal - 0.15) / 0.85;
  const opacidade = Math.min(1, t * 1.5) * lookAura;

  // Escala cresce com o giro, 0.7 a 1.0
  const escala = 0.7 + 0.3 * t;

  return { opacidade, escala };
}
