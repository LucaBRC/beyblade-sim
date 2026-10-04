// claude---(bacia-bb10)
// O centro do BB-10 é uma tigela: altura 0-inclinada no meio, só subindo com r até a rampa e além (sem vale), em 360°.
// Antes, o mapa do dump trazia um disco perfeitamente plano de r = 0 a ~91 mm (11,36 mm em todo ponto).
import { describe, it, expect } from 'vitest';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { relevoBacia, validarBacia } from '../../src/content/bacia.ts';
import { criarChaoGrade } from '../../src/sim/chao-grade.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const dados = await carregarDadosNode();
const chao = criarChaoGrade(compilarEstadio('bb10', dados));
const h = (rmm: number, a: number): number => chao.altura((rmm / 1000) * Math.cos(a), (rmm / 1000) * Math.sin(a)) * 1000; // mm
const ANGULOS = Array.from({ length: 360 }, (_, k) => (2 * Math.PI * k) / 360);
// a grade guarda alturas em passos de 0,01 mm (unidadeMm): uma descida menor que isso entre dois raios é quantização, não vale
const QUANTUM = 0.01;

describe('bacia do BB-10', () => {
  it('a altura não desce com r, de 0 a 160 mm, nos 360° (passo de 1 mm; tolerância = 1 quantum da grade)', () => {
    let pior = Infinity, onde = '';
    for (const a of ANGULOS) for (let r = 0; r < 160; r++) {
      const d = h(r + 1, a) - h(r, a);
      if (d < pior) { pior = d; onde = `r ${r} mm, ${((a * 180) / Math.PI).toFixed(0)}°`; }
    }
    console.log(`[bacia] pior Δh entre raios vizinhos: ${pior.toFixed(4)} mm em ${onde}`);
    expect(pior).toBeGreaterThanOrEqual(-QUANTUM);
  });

  it('inclinação 0 no centro e média de 1° a 4° em r = 50–90 mm, em todo ângulo', () => {
    const e = 0.5; // mm
    const centro = Math.max(...ANGULOS.map((a) => Math.abs(h(e, a) - h(0, a)) / e));
    expect(centro).toBeLessThan(0.002); // < 0,12°
    for (const a of ANGULOS) {
      const m = (h(90, a) - h(50, a)) / 40;
      expect(m).toBeGreaterThan(0.01746); // tan 1°
      expect(m).toBeLessThan(0.06993); // tan 4°
    }
  });

  it('o centro desce (antes ficava em 11,36 mm, plano até r ≈ 91 mm) e a Tornado Ridge não muda', () => {
    expect(h(0, 0)).toBeLessThan(11.36 - 1);
    expect(relevoBacia(122.5, { raio: 110, profundidade: 3.4, raioDisco: 95 })).toBe(0);
  });

  it('faixas acopladas: combinação ruim dá erro claro', () => {
    expect(() => validarBacia({ raio: 98, profundidade: 3, raioDisco: 95 })).toThrow(/anel plano/);
    expect(() => validarBacia({ raio: 125, profundidade: 3, raioDisco: 95 }, 122.5)).toThrow(/crista/);
    expect(() => validarBacia({ raio: 110, profundidade: 1, raioDisco: 95 })).toThrow(/1° a 4°/);
    expect(() => validarBacia({ raio: 110, profundidade: 6, raioDisco: 95 })).toThrow(/1° a 4°/);
    expect(() => validarBacia({ raio: 100, profundidade: 20, raioDisco: 95 })).toThrow(/rampa/);
    expect(() => validarBacia({ raio: 110, profundidade: 3.4, raioDisco: 95 }, 122.5)).not.toThrow();
  });
});
