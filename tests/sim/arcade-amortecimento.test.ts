// claude---(firmeza-eixo) o amortecimento do arcade: o eixo vai para a direção do L, o L fica, a energia só cai
import { describe, it, expect } from 'vitest';
import { regrasArcade } from '../../src/sim/arcade.ts';
import { alinhar } from '../../src/sim/arcade-estabilidade.ts';
import { criarCorpo, eixo, energiaCinetica, giro } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { fromAxisAngle } from '../../src/core/quat.ts';
import { dot, len, v } from '../../src/core/vec3.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada, avancar } from '../../src/tools/visao/batalha.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { specTeste } from './apoio.ts';

const DT = 1 / 2000;
/** Ângulo entre o eixo e a reta do L, graus. */
const desvio = (c: Corpo): number => Math.acos(Math.min(1, Math.abs(dot(eixo(c), c.L)) / len(c.L))) * 180 / Math.PI;

/** Corpo com o eixo inclinado `graus` e o L vertical (nutação pura), girando `omega` rad/s (sinal = sentido). */
function nutando(graus: number, omega: number): Corpo {
  const c = criarCorpo(specTeste());
  c.q = fromAxisAngle(v(1, 0, 0), (graus * Math.PI) / 180);
  c.L = v(0, c.spec.I3 * omega, 0);
  c.ativo = true;
  return c;
}

describe('amortecimento: contrato', () => {
  it('validação: ≥ 0 e finito (ou null)', () => {
    expect(regrasArcade().amortecimento).toBeNull();
    for (const k of [-1, Number.NaN, Number.POSITIVE_INFINITY]) expect(() => regrasArcade({ amortecimento: k })).toThrow('amortecimento');
    expect(regrasArcade({ amortecimento: 0 }).amortecimento).toBe(0);
  });
});

describe('alinhar', () => {
  for (const omega of [500, -500]) {
    it(`giro ${omega > 0 ? 'esquerdo' : 'direito'}: o L não muda, o desvio e a energia só caem, e o eixo não vira`, () => {
      const c = nutando(4, omega), L0 = c.L;
      let d = desvio(c), e = energiaCinetica(c);
      for (let i = 0; i < 400; i++) {
        alinhar(c, 100, DT);
        expect(c.L).toEqual(L0);
        const d1 = desvio(c), e1 = energiaCinetica(c);
        expect(d1).toBeLessThanOrEqual(d + 1e-12);
        expect(e1).toBeLessThanOrEqual(e + 1e-15);
        d = d1; e = e1;
      }
      expect(d).toBeLessThan(0.01); // 0,2 s a 100/s: e^(−20)
      expect(Math.sign(giro(c))).toBe(Math.sign(omega));
      expect(eixo(c).y).toBeGreaterThan(0.9999); // o eixo foi para o L (vertical), não para −L
    });
  }

  it('alinhado: nada muda', () => {
    const c = nutando(0, 500), q0 = c.q;
    alinhar(c, 100, DT);
    expect(c.q).toEqual(q0);
  });
});

describe('amortecimento na batalha (BB-10)', () => {
  it('Storm Pegasus 105RF × Meteo L-Drago: o desvio eixo × L em giro alto cai de > 1,5° para < 0,5°', async () => {
    const dados = await carregarDadosNode(), ctx = criarContexto(dados), base = compilarArcade(dados);
    const p50 = (k: number): number => {
      const r = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 2, { ...base, regras: { ...base.regras, firmeza: 3, amortecimento: k } });
      const xs: number[] = [];
      for (let t = 0; t < 40000 && !r.resultado; t++) {
        avancar(r, ctx);
        const c = r.mundo.corpos[0]!;
        if (t > 2000 && t % 20 === 0 && c.ativo && Math.abs(giro(c)) > 300) xs.push(desvio(c));
      }
      xs.sort((a, b) => a - b);
      return xs[Math.floor(xs.length / 2)]!;
    };
    expect(p50(0)).toBeGreaterThan(1.5); // medido: 3,2° (4 sementes); com 100, 0,09° nesta semente e 0,08–0,62° nas sementes 1–4
    expect(p50(100)).toBeLessThan(0.5);
  }, 120_000);
});
