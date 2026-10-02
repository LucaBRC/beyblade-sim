// claude---(pipeline-estadio)
import { describe, it, expect } from 'vitest';
import { rasterizarAlturas, desfocar, codificarUint16 } from '../../pipeline/estadio.ts';

const grade = { n: 5, passo: 1, origem: -2 };

/** Dois triângulos cobrindo o quadrado [x0,x1]×[z0,z1] com y = f(x,z). */
function plano(x0: number, x1: number, z0: number, z1: number, f: (x: number, z: number) => number): Float64Array {
  const P = (x: number, z: number): number[] => [x, f(x, z), z];
  return new Float64Array([...P(x0, z0), ...P(x1, z0), ...P(x1, z1), ...P(x0, z0), ...P(x1, z1), ...P(x0, z1)]);
}

describe('rasterizarAlturas', () => {
  it('plano horizontal y=5 cobrindo a grade', () => {
    const h = rasterizarAlturas([plano(-10, 10, -10, 10, () => 5)], grade);
    expect(h).toHaveLength(25);
    expect(Array.from(h).every((v) => v === 5)).toBe(true);
  });

  it('plano inclinado y = 0.5x + 2 dá valores exatos; índice = iz·n + ix', () => {
    const h = rasterizarAlturas([plano(-10, 10, -10, 10, (x) => 0.5 * x + 2)], grade);
    for (let iz = 0; iz < 5; iz++) {
      for (let ix = 0; ix < 5; ix++) {
        expect(h[iz * 5 + ix]).toBeCloseTo(0.5 * (-2 + ix) + 2, 12);
      }
    }
  });

  it('altura depende de z, não de x (confere a ordem dos eixos)', () => {
    const h = rasterizarAlturas([plano(-10, 10, -10, 10, (_x, z) => z + 10)], grade);
    expect(h[0 * 5 + 4]).toBeCloseTo(8, 12);
    expect(h[4 * 5 + 0]).toBeCloseTo(12, 12);
  });

  it('amostra fora de qualquer triângulo vale 0', () => {
    const h = rasterizarAlturas([plano(-0.5, 0.5, -0.5, 0.5, () => 7)], grade);
    expect(h[2 * 5 + 2]).toBe(7);
    expect(h[0]).toBe(0);
    expect(h[24]).toBe(0);
    expect(Array.from(h).filter((v) => v !== 0)).toHaveLength(1);
  });

  it('triângulos sobrepostos: fica o mais alto, em qualquer ordem', () => {
    const a = plano(-10, 10, -10, 10, () => 3);
    const b = plano(-10, 10, -10, 10, () => 8);
    expect(rasterizarAlturas([a, b], grade)[12]).toBe(8);
    expect(rasterizarAlturas([b, a], grade)[12]).toBe(8);
  });

  it('triângulo vertical é ignorado', () => {
    const v = new Float64Array([0, 0, 0, 0, 9, 0, 1, 5, 0]);
    const h = rasterizarAlturas([v], grade);
    expect(Array.from(h).every((x) => x === 0)).toBe(true);
  });

  it('amostra exatamente na aresta compartilhada é coberta', () => {
    // a diagonal passa pelas amostras (ix, iz) com ix = iz
    const h = rasterizarAlturas([plano(-2, 2, -2, 2, () => 4)], grade);
    expect(Array.from(h).every((x) => x === 4)).toBe(true);
  });
});

describe('desfocar', () => {
  it('campo constante não muda (borda replicada)', () => {
    const h = new Float64Array(81).fill(3.5);
    const d = desfocar(h, 9, 1.5);
    for (const v of d) expect(v).toBeCloseTo(3.5, 12);
  });

  it('impulso se espalha e conserva a soma longe da borda', () => {
    const n = 21;
    const h = new Float64Array(n * n);
    h[10 * n + 10] = 1;
    const d = desfocar(h, n, 1.5);
    expect(d[10 * n + 10]!).toBeLessThan(1);
    expect(d[10 * n + 11]!).toBeGreaterThan(0);
    expect(d[10 * n + 11]).toBeCloseTo(d[11 * n + 10]!, 14);
    expect(d.reduce((s, v) => s + v, 0)).toBeCloseTo(1, 10);
  });

  it('sigma 0 devolve cópia igual', () => {
    const h = new Float64Array([1, 2, 3, 4]);
    const d = desfocar(h, 2, 0);
    expect(Array.from(d)).toEqual([1, 2, 3, 4]);
    expect(d === h).toBe(false);
  });
});

describe('codificarUint16', () => {
  const decodificar = (b64: string): number[] => {
    const bytes = Buffer.from(b64, 'base64');
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    return Array.from({ length: bytes.byteLength / 2 }, (_, i) => dv.getUint16(i * 2, true));
  };

  it('ida e volta com erro ≤ metade da unidade', () => {
    const unidade = 0.01;
    const h = new Float64Array([0, 0.004, 0.006, 11.4321, 96.0049, 655.35]);
    const volta = decodificar(codificarUint16(h, unidade)).map((u) => u * unidade);
    expect(volta).toHaveLength(6);
    h.forEach((x, i) => expect(Math.abs(volta[i]! - x)).toBeLessThanOrEqual(unidade / 2 + 1e-12));
  });

  it('é little-endian', () => {
    expect(decodificar(codificarUint16(new Float64Array([258]), 1))).toEqual([258]);
    expect(Array.from(Buffer.from(codificarUint16(new Float64Array([258]), 1), 'base64'))).toEqual([2, 1]);
  });

  it('fora de [0, 65535] lança erro', () => {
    expect(() => codificarUint16(new Float64Array([655.36]), 0.01)).toThrow('fora');
    expect(() => codificarUint16(new Float64Array([-1]), 0.01)).toThrow('fora');
  });
});
