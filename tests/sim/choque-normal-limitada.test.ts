// claude---(calibrar-pontas)
import { describe, it, expect } from 'vitest';
import { limitarNaRadial, misturarPorForca } from '../../src/sim/normal-contato.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';

const norma = (n: { x: number; y: number; z: number }) => Math.hypot(n.x, n.y, n.z);

describe('choque bey × bey: normal limitada à radial (fisica.choqueNormalLimitada)', () => {
  it('normal dentro do limite passa igual, bit a bit', () => {
    const n = { x: 0.9, y: 0.1, z: Math.sqrt(1 - 0.81 - 0.01) };
    expect(limitarNaRadial(n, 0.03, 0, 0.5)).toBe(n);
  });

  it('flanco de 60° com teto tan = 0,18: a horizontal sai a atan(0,18) da radial, norma 1, a vertical proporcional', () => {
    const c = Math.cos(Math.PI / 3), s = Math.sin(Math.PI / 3);
    const n = { x: c * 0.99, y: Math.sqrt(1 - 0.99 * 0.99), z: s * 0.99 };
    const r = limitarNaRadial(n, 0.02, 0, 0.18);
    expect(norma(r)).toBeCloseTo(1, 12);
    expect(r.z / r.x).toBeCloseTo(0.18, 12);
    expect(r.y).toBeGreaterThan(0);
  });

  it('tan 0 = radial pura; a radial em qualquer direção do ponto', () => {
    const r = limitarNaRadial({ x: 0, y: 0, z: 1 }, -0.01, 0.01, 0); // ponto a 135°: a normal (0,0,1) tem radial > 0
    expect(r.x).toBeCloseTo(-Math.SQRT1_2, 12);
    expect(r.z).toBeCloseTo(Math.SQRT1_2, 12);
  });

  it('normal sem componente para fora na radial e ponto no eixo passam sem mudança', () => {
    const n = { x: -1, y: 0, z: 0 };
    expect(limitarNaRadial(n, 0.02, 0, 0)).toBe(n);
    expect(limitarNaRadial({ x: 1, y: 0, z: 0 }, 0, 0, 0)).toEqual({ x: 1, y: 0, z: 0 });
  });

  it('desligada por padrão: o spec compilado não tem o campo; com o toggle no tuning, tem o valor', async () => {
    const dados = await carregarDadosNode();
    expect(compilarBey('storm-pegasus-105rf', dados).choqueTangenteMax).toBeUndefined();
    const ligada = { ...dados, tuning: { ...dados.tuning, 'fisica.choqueNormalLimitada': 1, 'fisica.choqueTangenteMax': 0.18 } };
    expect(compilarBey('storm-pegasus-105rf', ligada).choqueTangenteMax).toBe(0.18);
  });

  it('pela força: parado ou se afastando vale a limitada; de vForte para cima, a do flanco; no meio, a mistura com norma 1', () => {
    const bruta = { x: 0.6, y: 0, z: 0.8 }, lim = { x: 1, y: 0, z: 0 };
    expect(misturarPorForca(bruta, lim, 0, 0.6)).toBe(lim);
    expect(misturarPorForca(bruta, lim, -0.3, 0.6)).toBe(lim);
    expect(misturarPorForca(bruta, lim, 0.6, 0.6)).toBe(bruta);
    expect(misturarPorForca(bruta, lim, 2, 0.6)).toBe(bruta);
    const meio = misturarPorForca(bruta, lim, 0.3, 0.6);
    expect(norma(meio)).toBeCloseTo(1, 12);
    expect(meio.z / meio.x).toBeCloseTo(0.4 / 0.8, 12);
  });

  it('pela força: desligada por padrão; só entra no spec junto com a limitada', async () => {
    const dados = await carregarDadosNode();
    const t = { 'fisica.choqueNormalPorForca': 1, 'fisica.choqueVelocidadeForte': 0.6 };
    expect(compilarBey('storm-pegasus-105rf', { ...dados, tuning: { ...dados.tuning, ...t } }).choqueVelocidadeForte).toBeUndefined();
    const com = compilarBey(
      'storm-pegasus-105rf', { ...dados, tuning: { ...dados.tuning, ...t, 'fisica.choqueNormalLimitada': 1, 'fisica.choqueTangenteMax': 0 } }
    );
    expect(com.choqueVelocidadeForte).toBe(0.6);
    expect(com.choqueTangenteMax).toBe(0);
    const so = compilarBey(
      'storm-pegasus-105rf', { ...dados, tuning: { ...dados.tuning, 'fisica.choqueNormalLimitada': 1, 'fisica.choqueTangenteMax': 0.18 } }
    );
    expect(so.choqueVelocidadeForte).toBeUndefined();
  });
});
