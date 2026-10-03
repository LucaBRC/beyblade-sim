// claude---(sistema-4d) frame livre (Diablo no Ultimate Balance): escala do atrito do choque nos ângulos de metal do bey.
import { describe, expect, it } from 'vitest';
import { criarCorpo } from '../../src/sim/corpo.ts';
import { atritoComFrame } from '../../src/sim/frame-livre.ts';
import { specTeste } from './apoio.ts';

const comum = criarCorpo(specTeste());
const livre = criarCorpo(specTeste({ escalaAtritoMetal: 0.3 }));
const outroLivre = criarCorpo(specTeste({ escalaAtritoMetal: 0.5 }));

describe('atritoComFrame', () => {
  it('sem o campo nos dois beys, devolve o atrito do par sem conta (bit a bit)', () => {
    for (const mu of [0.35, 0.1 + 0.2, 1 / 3]) expect(atritoComFrame(mu, comum, 'metal', comum, 'metal')).toBe(mu);
  });

  it('escala só o lado com frame livre e só onde o material dele no ponto é metal', () => {
    expect(atritoComFrame(0.4, livre, 'metal', comum, 'metal')).toBeCloseTo(0.12, 15);
    expect(atritoComFrame(0.4, comum, 'metal', livre, 'metal')).toBeCloseTo(0.12, 15);
    expect(atritoComFrame(0.4, livre, 'plastico', comum, 'metal')).toBe(0.4);
    expect(atritoComFrame(0.4, livre, 'metal', outroLivre, 'metal')).toBeCloseTo(0.4 * 0.3 * 0.5, 15);
  });
});
