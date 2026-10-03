// claude---(vfx-gemini)
// Teste puro da aura (sem dependência do Three.js)
import { describe, it, expect } from 'vitest';
import { auraModelo } from '../../src/tools/visao/vfx/aura-modelo.ts';

describe('Modelo puro da aura', () => {
  it('giro zero ou muito baixo (abaixo de 0.15) deixa a aura invisível', () => {
    expect(auraModelo(0, 1)).toEqual({ opacidade: 0, escala: 0 });
    expect(auraModelo(0.14, 1)).toEqual({ opacidade: 0, escala: 0 });
  });

  it('giro maior que 0.15 aumenta opacidade e escala', () => {
    const baixo = auraModelo(0.2, 1);
    const alto = auraModelo(1.0, 1);

    expect(baixo.opacidade).toBeGreaterThan(0);
    expect(baixo.escala).toBeGreaterThan(0);

    expect(alto.opacidade).toBeGreaterThan(baixo.opacidade);
    expect(alto.escala).toBeGreaterThan(baixo.escala);
  });

  it('look = 0 desliga a aura ou ajusta opacidade', () => {
    expect(auraModelo(1.0, 0)).toEqual({ opacidade: 0, escala: 0 });

    const maximo = auraModelo(1.0, 1.2);
    const normal = auraModelo(1.0, 1.0);

    expect(maximo.opacidade).toBeGreaterThan(normal.opacidade);
  });
});
