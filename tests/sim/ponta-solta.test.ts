// claude---(testes-ponta-solta)
// Ponta solta (ES), modelo quase estático: o torque de giro que chega ao corpo é o menor entre o do
// chão (μ·N·raioGiro) e o do eixo interno (μi·N·raioInterno). Em pé, sem ar, o giro cai em linha
// reta com esse torque; a razão entre a perda da solta e a da presa é a razão dos torques.
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { giro } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo, DT } from '../../src/sim/mundo.ts';
import { raioGiroEfetivo } from '../../src/sim/ponta-solta.ts';
import type { PontaSpec } from '../../src/sim/bey-spec.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

const PONTA = { forma: 'afiada', raio: 0.0005, atrito: 0.5, raioGiro: 0.001 } as const;

function perdaEmUmSegundo(ponta: Partial<PontaSpec>): number {
  const m = criarMundo({ chao: criarChaoPlano(), beys: [specTeste({ ponta: { ...PONTA, ...ponta } })], semente: 1 });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(500) });
  passo(m);
  for (let i = 0; i < 0.1 / DT; i++) passo(m); // assenta
  const g0 = Math.abs(giro(m.corpos[0]!));
  for (let i = 0; i < 1 / DT; i++) passo(m);
  return g0 - Math.abs(giro(m.corpos[0]!));
}

describe('ponta solta', () => {
  it('raio de giro efetivo: o menor dos dois torques, dividido pelo atrito do chão', () => {
    const solta = { ...specTeste().ponta, ...PONTA, solta: true, atritoInterno: 0.1, raioInterno: 0.001 };
    expect(raioGiroEfetivo(solta, 0.001)).toBeCloseTo((0.1 * 0.001) / 0.5, 15);
    expect(raioGiroEfetivo({ ...solta, atritoInterno: 0.9 }, 0.001)).toBe(0.001); // o chão limita
    expect(raioGiroEfetivo({ ...solta, solta: false }, 0.001)).toBe(0.001);
  });

  it('com eixo de baixo atrito, perde giro na razão prevista (±2%)', () => {
    const presa = perdaEmUmSegundo({});
    const solta = perdaEmUmSegundo({ solta: true, atritoInterno: 0.1, raioInterno: 0.001 });
    expect(presa).toBeGreaterThan(10); // o atrito de giro age de verdade
    expect(Math.abs(solta / presa / 0.2 - 1)).toBeLessThan(0.02);
  });
});
