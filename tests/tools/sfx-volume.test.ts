// claude---(sfx-gemini)
import { describe, it, expect } from 'vitest';
import { ESTADO_VOLUME_INICIAL, calcularGanhoEfetivo, aplicarTecla, textoHudVolume } from '../../src/tools/visao/sfx/volume.ts';

describe('volume do sfx', () => {
  it('aplica limites no volume (0 a 1)', () => {
    let estado = ESTADO_VOLUME_INICIAL;
    for (let i = 0; i < 20; i++) {
      estado = aplicarTecla(estado, 'Equal') ?? estado;
    }
    expect(estado.volume).toBe(1);
    
    for (let i = 0; i < 20; i++) {
      estado = aplicarTecla(estado, 'Minus') ?? estado;
    }
    expect(estado.volume).toBe(0);
  });

  it('mudo zera o ganho sem perder o volume original', () => {
    const estadoMudo = aplicarTecla(ESTADO_VOLUME_INICIAL, 'KeyN');
    expect(estadoMudo).toBeDefined();
    expect(estadoMudo?.mudo).toBe(true);
    expect(estadoMudo?.volume).toBe(ESTADO_VOLUME_INICIAL.volume);
    expect(calcularGanhoEfetivo(estadoMudo!)).toBe(0);
  });

  it('tecla alheia retorna null', () => {
    expect(aplicarTecla(ESTADO_VOLUME_INICIAL, 'KeyR')).toBeNull();
  });

  it('gera o texto correto para o HUD', () => {
    expect(textoHudVolume(ESTADO_VOLUME_INICIAL)).toBe('som 70% · N mudo · -/= volume');
    const estadoMudo = aplicarTecla(ESTADO_VOLUME_INICIAL, 'KeyN');
    expect(textoHudVolume(estadoMudo!)).toBe('som mudo · N mudo · -/= volume');
  });
});
