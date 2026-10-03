// claude---(trig)
// sen, cos, senCos e tan do módulo próprio: ≤ 2 ulp contra o Math em 1e5 amostras por faixa (faixas medidas por
// src/tools/diag/trig-args.ts: |arg| máx 6,27 no carregamento, 3,66 no caminho quente; testamos até 10× isso),
// casos exatos e as identidades (senCos = (sen, cos) bit a bit; |sen² + cos² − 1| ≤ 2⁻⁵² na forma ingênua).
import { describe, it, expect } from 'vitest';
import { sen, cos, senCos, tan, LIMITE_REDUCAO } from '../../src/core/trig/index.ts';
import { criarPrng } from '../../src/core/prng.ts';
import { piorErro, uniforme, logUniforme, bordaQuadrante, N } from './trig-apoio.ts';
import type { Gerador } from './trig-apoio.ts';

const FAIXAS: [string, Gerador][] = [
  ['|x| < 1e-8', uniforme(-1e-8, 1e-8)],
  ['|x| ≤ π/4', uniforme(-Math.PI / 4, Math.PI / 4)],
  ['|x| ≤ 6,3 (medida)', uniforme(-6.3, 6.3)],
  ['|x| ≤ 63 (10× a medida)', uniforme(-63, 63)],
  ['|x| log-uniforme em [1e-8, 63]', logUniforme(1e-8, 63)],
  ['bordas kπ/2 ± ε, |k| ≤ 40', bordaQuadrante(40)],
];
const FUNCOES: [string, (x: number) => number, (x: number) => number][] = [
  ['sen', sen, Math.sin], ['cos', cos, Math.cos], ['tan', tan, Math.tan],
];

describe('sen, cos e tan: ≤ 2 ulp contra o Math', () => {
  for (const [nome, f, ref] of FUNCOES) {
    FAIXAS.forEach(([faixa, g], i) => {
      it(`${nome} em ${faixa}`, () => {
        const pior = piorErro(f, ref, [g], 1000 + i);
        expect(pior.ulps, `pior em x = ${pior.x}: ${pior.obtido} × Math ${pior.esperado}`).toBeLessThanOrEqual(2);
      });
    });
  }
});

describe('casos exatos', () => {
  it('sen(±0) = ±0, cos(±0) = 1, tan(±0) = ±0', () => {
    expect(Object.is(sen(0), 0)).toBe(true);
    expect(Object.is(sen(-0), -0)).toBe(true);
    expect(cos(0)).toBe(1);
    expect(cos(-0)).toBe(1);
    expect(Object.is(tan(-0), -0)).toBe(true);
    expect(Object.is(senCos(-0).sen, -0)).toBe(true);
  });

  it('ângulo pequeno: x abaixo do limiar de cada função no msun, kernel acima dele', () => {
    // limiares: sen 2⁻²⁶ ≈ 1,49e-8; cos ~2⁻²⁷·√2 ≈ 1,05e-8; tan 2⁻²⁷ ≈ 7,45e-9
    for (const x of [1e-300, -1e-20, 1e-9, -1.4e-8]) expect(sen(x)).toBe(x);
    for (const x of [1e-300, -1e-20, 1e-9, -7.4e-9]) expect(tan(x)).toBe(x);
    for (const x of [1e-300, -1e-20, 1e-8, -1.05e-8]) expect(cos(x)).toBe(1);
    expect(cos(1.06e-8)).toBe(0.9999999999999999); // acima do limiar do cos: 1 − x²/2 já pesa no último bit
  });

  it('NaN e ±Inf dão NaN; |x| finito ≥ LIMITE_REDUCAO lança RangeError', () => {
    for (const f of [sen, cos, tan]) {
      for (const x of [NaN, Infinity, -Infinity]) expect(f(x)).toBeNaN();
      expect(() => f(LIMITE_REDUCAO)).toThrow(RangeError);
      expect(() => f(-1e300)).toThrow(RangeError);
      expect(() => f(LIMITE_REDUCAO * 0.999)).not.toThrow();
    }
    expect(senCos(NaN).cos).toBeNaN();
  });
});

describe('identidades', () => {
  const geradores = FAIXAS.map(([, g]) => g);

  it('senCos dá o mesmo bit que sen e cos em separado', () => {
    const p = criarPrng(7);
    let diferentes = 0;
    for (let i = 0; i < N; i++) {
      const x = geradores[i % geradores.length]!(p);
      const sc = senCos(x);
      if (!Object.is(sc.sen, sen(x)) || !Object.is(sc.cos, cos(x))) diferentes++;
    }
    expect(diferentes).toBe(0);
  });

  // Limite de 2⁻⁵² (1 ulp acima de 1), decidido pelo Claude principal: na forma ingênua s·s + c·c − 1 só assume
  // múltiplos de 2⁻⁵³ (e 2⁻⁵² acima de 1), então o 2e-16 do briefing era inalcançável até com arredondamento correto.
  // Medido (src/tools/diag/trig-comparar.ts, 6e5 amostras em |x| ≤ 63): módulo 2,22e-16 e Math 2,22e-16.
  it('|sen² + cos² − 1| ≤ 2⁻⁵² na forma ingênua', () => {
    const p = criarPrng(8);
    let pior = 0;
    for (let i = 0; i < N; i++) {
      const { sen: s, cos: c } = senCos(geradores[i % geradores.length]!(p));
      pior = Math.max(pior, Math.abs(s * s + c * c - 1));
    }
    expect(pior).toBeLessThanOrEqual(2 ** -52);
  });
});
