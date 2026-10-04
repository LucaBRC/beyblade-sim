// claude---(controles-manuais) as teclas dos golpes: sem conflito entre si nem com a tecla da CPU, e o ?cpu= da URL
import { describe, it, expect } from 'vitest';
import { cpuDaUrl, GOLPES_DAS_TECLAS, TECLA_CPU } from '../../src/tools/controles/teclas.ts';

describe('teclas dos golpes', () => {
  it('cada lado tem os 3 golpes e a tecla da CPU não é de golpe', () => {
    for (const lado of [0, 1]) {
      const golpes = Object.values(GOLPES_DAS_TECLAS).filter(([l]) => l === lado).map(([, g]) => g);
      expect(new Set(golpes)).toEqual(new Set(['investida', 'bloqueio', 'desvio']));
    }
    expect(GOLPES_DAS_TECLAS[TECLA_CPU]).toBeUndefined();
  });
  it('?cpu=: padrão é a CPU no 2P; valor desconhecido também', () => {
    expect(cpuDaUrl(null)).toEqual([false, true]);
    expect(cpuDaUrl('nenhuma')).toEqual([false, false]);
    expect(cpuDaUrl('1p')).toEqual([true, false]);
    expect(cpuDaUrl('ambos')).toEqual([true, true]);
    expect(cpuDaUrl('xyz')).toEqual([false, true]);
  });
});
