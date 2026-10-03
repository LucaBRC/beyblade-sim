// claude---(coice-falso)
// A inclinação vertical da normal (∂r/∂y) nas faixas da borda do contorno. A amostra de P está sempre dentro
// de uma faixa de A, então o contato é com a face lateral dela: a inclinação é a do perfil onde ele existe.
// Sem perfil a ±1,5 mm de um lado (topo, fundo ou setor vazio, raio 0: quina), a face vertical da faixa; com o
// sentido em que o perfil segue (a face de P contra a quina de A), a diferença de um lado só. O "raio 0" do
// vizinho ausente não pode virar uma rampa de 60° (era o que levantava os beys no choque).
import { describe, it, expect } from 'vitest';
import type { FaixaContorno } from '../../src/sim/bey-spec.ts';
import { normalNoPonto } from '../../src/sim/contorno.ts';
import { specTeste } from './apoio.ts';

const N = 64;
/** faixas de 1 mm de y0 a y0 + n mm; raio(y no meio da faixa, índice da amostra) */
function contorno(n: number, y0: number, raio: (y: number, i: number) => number): FaixaContorno[] {
  return Array.from({ length: n }, (_, k) => {
    const a = y0 + k * 0.001, meio = a + 0.0005;
    const raios = Array.from({ length: N }, (_, i) => raio(meio, i));
    return { y0: a, y1: a + 0.001, raios, materiais: raios.map(() => 'metal' as const) };
  });
}
const radial = (n: { x: number; z: number }, theta: number) => n.x * Math.cos(theta) + n.z * Math.sin(theta);

describe('normal na borda do contorno: cilindro', () => {
  const cil = specTeste({ contorno: contorno(8, 0.015, () => 0.022) });
  for (const y of [0.0152, 0.0158, 0.019, 0.0222, 0.0229]) {
    it(`y = ${(y * 1000).toFixed(1)} mm: normal horizontal exata (faixa de baixo, meio e de cima), com ou sem sentido`, () => {
      for (const theta of [0, 0.3, 2.5]) for (const sentido of [0, 1, -1]) {
        const n = normalNoPonto(cil, y, theta, sentido);
        expect(Math.abs(n.y)).toBe(0);
        expect(radial(n, theta)).toBeCloseTo(1, 12);
      }
    });
  }
  it('uma faixa só: normal horizontal', () => {
    const disco = specTeste({ contorno: contorno(1, 0.015, () => 0.022) });
    expect(Math.abs(normalNoPonto(disco, 0.0155, 1).y)).toBe(0);
  });
});

describe('normal na borda do contorno: cone de dr/dy = −0,5 (n_y = 0,5/√1,25)', () => {
  const ny = 0.5 / Math.sqrt(1.25);
  const cone = specTeste({ contorno: contorno(12, 0.015, (y) => 0.03 - 0.5 * (y - 0.015)) });
  it('meio (perfil dos dois lados): inclinação exata do cone, com ou sem sentido', () => {
    for (const theta of [0, 1, 2.5]) for (const sentido of [0, 1, -1]) {
      const n = normalNoPonto(cone, 0.021, theta, sentido);
      expect(n.y).toBeCloseTo(ny, 9);
      expect(radial(n, theta)).toBeCloseTo(1 / Math.sqrt(1.25), 9);
    }
  });
  // quina: sem sentido, a face vertical da faixa; com o sentido em que o perfil segue, a face do cone (um lado só)
  const quinas = [['faixa de baixo', 0.0152, 1], ['2ª faixa', 0.0163, 1], ['penúltima', 0.0258, -1], ['faixa de cima', 0.0268, -1]] as const;
  for (const [nome, y, sentido] of quinas) {
    it(`${nome} (y = ${(y * 1000).toFixed(1)} mm, quina): horizontal; com sentido ${sentido}, inclinação exata do cone`, () => {
      for (const theta of [0, 1, 2.5]) {
        expect(Math.abs(normalNoPonto(cone, y, theta).y)).toBe(0);
        const n = normalNoPonto(cone, y, theta, sentido);
        expect(n.y).toBeCloseTo(ny, 9);
        expect(radial(n, theta)).toBeCloseTo(1 / Math.sqrt(1.25), 9);
        // na última faixa, para o lado em que o perfil acaba não há faixa colada: horizontal (na 2ª e na
        // penúltima há, a menos de 1,5 mm, e o sentido contrário também mede o cone)
        if (nome.startsWith('faixa')) expect(Math.abs(normalNoPonto(cone, y, theta, -sentido).y)).toBe(0);
        else expect(normalNoPonto(cone, y, theta, -sentido).y).toBeCloseTo(ny, 9);
      }
    });
  }
  it('faixa de cima vazia num setor (raio 0): no setor, quina (horizontal, ou o cone para baixo); fora, o cone', () => {
    // as duas faixas de cima com raio 0 nas amostras 0..15 (θ de 0 a 90°)
    const setor = specTeste({ contorno: contorno(12, 0.015, (y, i) => (y > 0.025 && i < 16 ? 0 : 0.03 - 0.5 * (y - 0.015))) });
    for (const theta of [0.3, 0.8]) {
      expect(Math.abs(normalNoPonto(setor, 0.0245, theta).y)).toBe(0);
      expect(normalNoPonto(setor, 0.0245, theta, -1).y).toBeCloseTo(ny, 9);
    }
    expect(normalNoPonto(setor, 0.0245, 3).y).toBeCloseTo(ny, 9);
  });
});

describe('normal na borda do contorno: o degrau com os dois vizinhos não muda (fora do escopo)', () => {
  it('degrau de 22 para 10 mm entre faixas com vizinhos dos dois lados: continua no teto de 60°', () => {
    const degrau = specTeste({ contorno: contorno(8, 0.015, (y) => (y < 0.019 ? 0.022 : 0.01)) });
    expect(normalNoPonto(degrau, 0.0185, 0.3).y).toBeCloseTo(Math.sin(Math.PI / 3), 9);
  });
});
