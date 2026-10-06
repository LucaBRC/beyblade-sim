// claude---(firmeza-eixo) o amortecimento do arcade: o eixo vai para a direção do L, o L fica, a energia só cai
import { describe, it, expect } from 'vitest';
import { numerosArcade, regrasArcade } from '../../src/regras/arcade.ts';
import { alinhar } from '../../src/regras/arcade-estabilidade.ts';
import { criarCorpo, eixo, energiaCinetica, giro } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { fromAxisAngle } from '../../src/core/quat.ts';
import { dot, len, v } from '../../src/core/vec3.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada, avancar } from '../../src/tools/visao/batalha.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { specTeste } from './apoio.ts';
import { lancamento } from '../../src/tools/bancada/lancamentos.ts'; // claude---(cenarios-explicitos)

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

/** claude---(cambaleio-folga) a folga (toggle, `arcade.estabilidade.folga`): 1° em graus e em seno (literal) */
const FOLGA_GRAUS = 1, SEN_FOLGA = 0.01745240643728351;

describe('alinhar', () => {
  for (const omega of [500, -500]) {
    it(`sem folga (toggle desligado, como no master) e giro ${
      omega > 0 ? 'esquerdo' : 'direito'
    }: o L não muda, o desvio e a energia só caem até zero, e o eixo não vira`,
      () => {
      const c = nutando(3, omega), L0 = { ...c.L };
      let d = desvio(c), e = energiaCinetica(c);
      for (let i = 0; i < 400; i++) { // 0,2 s
        alinhar(c, 100, DT);
        const d1 = desvio(c), e1 = energiaCinetica(c);
        expect(d1).toBeLessThanOrEqual(d + 1e-12);
        expect(e1).toBeLessThanOrEqual(e + 1e-15);
        d = d1; e = e1;
      }
      expect(c.L).toEqual(L0);
      expect(d).toBeLessThan(0.01); // 0,2 s a 100/s: e^(−20)
      expect(Math.sign(giro(c))).toBe(Math.sign(omega));
      expect(eixo(c).y).toBeGreaterThan(0.9999); // o eixo foi para o L (vertical), não para −L
    });
    // claude---(cambaleio-folga)
    it(`com folga de 1° e giro ${omega > 0 ? 'esquerdo' : 'direito'}: o desvio para na folga, o L não muda e a energia só cai`, () => {
      const c = nutando(3, omega), L0 = { ...c.L };
      let d = desvio(c), e = energiaCinetica(c);
      for (let i = 0; i < 400; i++) {
        alinhar(c, 100, DT, SEN_FOLGA);
        const d1 = desvio(c), e1 = energiaCinetica(c);
        expect(d1).toBeLessThanOrEqual(d + 1e-12);
        expect(e1).toBeLessThanOrEqual(e + 1e-15);
        d = d1; e = e1;
      }
      expect(c.L).toEqual(L0);
      expect(d).toBeGreaterThan(FOLGA_GRAUS - 0.01);
      expect(d).toBeLessThan(FOLGA_GRAUS + 0.01);
      expect(Math.sign(giro(c))).toBe(Math.sign(omega));
      expect(eixo(c).y).toBeGreaterThan(0.9998);
    });
  }

  it('sem folga, null ou 0 dão o mesmo resultado bit a bit', () => { // claude---(cambaleio-folga)
    const a = nutando(3, 500), b = nutando(3, 500);
    for (let i = 0; i < 100; i++) { alinhar(a, 100, DT); alinhar(b, 100, DT, 0); }
    expect(b.q).toEqual(a.q);
  });

  it('dentro da folga: nada muda (a física decide)', () => { // claude---(cambaleio-folga)
    const c = nutando(FOLGA_GRAUS * 0.9, 500), q0 = c.q;
    for (let i = 0; i < 100; i++) alinhar(c, 100, DT, SEN_FOLGA);
    expect(c.q).toEqual(q0);
  });

  it('senFolga: validação [0, 1) ou null, e só entra no hash quando > 0', () => { // claude---(cambaleio-folga)
    for (const s of [-0.1, 1, Number.NaN]) expect(() => regrasArcade({ senFolga: s })).toThrow('senFolga');
    const base = regrasArcade({ amortecimento: 100 });
    expect(numerosArcade(regrasArcade({ amortecimento: 100, senFolga: 0 }))).toEqual(numerosArcade(base));
    expect(numerosArcade(regrasArcade({ amortecimento: 100, senFolga: SEN_FOLGA }))).not.toEqual(numerosArcade(base));
  });

  it('alinhado: nada muda', () => {
    const c = nutando(0, 500), q0 = c.q;
    alinhar(c, 100, DT);
    expect(c.q).toEqual(q0);
  });
});

describe('amortecimento na batalha (BB-10)', () => {
  // claude---(cambaleio-folga) sem folga (como no master) o desvio cai a ~0; com a folga de 1° o cambaleio grande some e fica perto dela
  it('Storm Pegasus 105RF × Meteo L-Drago: o desvio eixo × L em giro alto cai de > 1,5° para < 0,5° (sem folga) e para perto de 1° (com folga)', async () => {
    const dados = await carregarDadosNode(), ctx = criarContexto(dados), base = compilarArcade(dados);
    expect(base.regras.senFolga).toBe(0); // o toggle vem desligado no tuning
    // claude---(cenarios-explicitos) lançamento explícito (estilo normal, sem a perturbação da semente) em 4 fases da roda, e a
    // MEDIANA delas: o duelo é caótico, e uma semente só mudava de lado com qualquer recalibração (com o ar 1 da trilha
    // calibrar-pontas, a semente 2 dava 1,35° sem a regra). Os limites são os de antes. Medido (mediana [fases 0, 90, 180, 270°]):
    // master 3,10 / 0,11 / 0,60°; calibrar-pontas 3,13 / 0,09 / 0,70°.
    const p50fase = (k: number, senFolga: number, fase: number): number => {
      const r = novaRodada(
        ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 2, { ...base, regras: { ...base.regras, firmeza: 3, amortecimento: k, senFolga } }
      );
      r.mundo.fila.forEach(
        (c, i) => {
          if (c.tipo === 'lancar') r.mundo.fila[i] = {
            ...c, params: { ...lancamento(r.specs[c.corpo]!, c.corpo as 0 | 1, 'normal', ctx.omegaLancador), fase }
          };
        }
      );
      const xs: number[] = [];
      for (let t = 0; t < 40000 && !r.resultado; t++) {
        avancar(r, ctx);
        const c = r.mundo.corpos[0]!;
        if (t > 2000 && t % 20 === 0 && c.ativo && Math.abs(giro(c)) > 300) xs.push(desvio(c));
      }
      xs.sort((a, b) => a - b);
      return xs[Math.floor(xs.length / 2)]!;
    };
    const p50 = (k: number, senFolga: number): number => {
      const v = [0, 1, 2, 3].map((q) => p50fase(k, senFolga, (q * Math.PI) / 2)).sort((a, b) => a - b);
      return (v[1]! + v[2]!) / 2;
    };
    expect(p50(0, 0)).toBeGreaterThan(1.5); // medido antes: 3,2° (4 sementes); com 100, 0,09° na semente 2 e 0,08–0,62° nas sementes 1–4
    expect(p50(100, 0)).toBeLessThan(0.5);
    expect(p50(100, SEN_FOLGA)).toBeLessThan(FOLGA_GRAUS + 0.25);
  }, 240_000);
});
