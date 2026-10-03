// claude---(sfx-novo)
import { describe, it, expect } from 'vitest';
import { TAXA, gravarWav, lerEm, lerWav, reamostrar } from '../../src/tools/sfx-propostas/wav.ts';
import { loudnessIntegrado, medir, momentaneoMax } from '../../src/tools/sfx-propostas/medidas.ts';
import { convolver } from '../../src/tools/sfx-propostas/fft.ts';

const seno = (f: number, a: number, s: number) =>
  Float32Array.from({ length: Math.round(s * TAXA) }, (_, i) => a * Math.sin((2 * Math.PI * f * i) / TAXA));

describe('sfx-propostas: WAV', () => {
  it('ida e volta em 16 bits preserva as amostras (erro ≤ meio passo) e a taxa', () => {
    const x = seno(440, 0.5, 0.1);
    const s = lerWav(gravarWav({ taxa: TAXA, canais: [x, x] }));
    expect(s.taxa).toBe(TAXA);
    expect(s.canais).toHaveLength(2);
    expect(s.canais[1]!.length).toBe(x.length);
    for (let i = 0; i < x.length; i += 97) expect(Math.abs(s.canais[0]![i]! - x[i]!)).toBeLessThan(1 / 32767);
  });

  it('reamostrar 44,1 → 48 kHz mantém a frequência do tom', () => {
    const x = Float32Array.from({ length: 44100 }, (_, i) => Math.sin((2 * Math.PI * 1000 * i) / 44100));
    const y = reamostrar(x, 44100, TAXA);
    expect(y.length).toBeGreaterThan(47990);
    expect(Math.abs(medir([y]).dominante - 1000)).toBeLessThan(2);
  });
});

describe('sfx-propostas: leitura fracionária', () => {
  it('na posição inteira devolve a amostra; no loop dá a volta; entre amostras de uma reta, interpola', () => {
    const x = new Float32Array([0, 1, 2, 3, 4]);
    expect(lerEm(x, 2)).toBe(2);
    expect(lerEm(x, 2.5)).toBeCloseTo(2.5, 6);
    expect(lerEm(x, 6, true)).toBe(1);
    expect(lerEm(x, -1, true)).toBe(4);
  });
});

describe('sfx-propostas: loudness BS.1770', () => {
  it('seno de 997 Hz com amplitude A dá 20·log10(A) − 3,01 LUFS (±0,1)', () => {
    for (const a of [1, 0.5, 0.1]) {
      const x = seno(997, a, 3);
      expect(loudnessIntegrado([x])).toBeCloseTo(20 * Math.log10(a) - 3.01, 1);
    }
  });

  it('estéreo soma os canais (+3,01 LU) e a porta de −70 corta o silêncio', () => {
    const x = seno(997, 0.25, 2), silencio = new Float32Array(TAXA * 4);
    const mono = loudnessIntegrado([x]);
    expect(loudnessIntegrado([x, x]) - mono).toBeCloseTo(3.01, 1);
    const comSilencio = new Float32Array(x.length + silencio.length); comSilencio.set(x);
    // sem porta, 4 s de silêncio em 6 s baixariam 4,8 LU; com a porta só os blocos de transição (meio cheios) pesam
    expect(Math.abs(loudnessIntegrado([comSilencio]) - mono)).toBeLessThan(0.5);
  });

  it('som curto: o momentâneo completa até 400 ms e não estoura', () => {
    const v = momentaneoMax([seno(997, 1, 0.1)]);
    expect(v).toBeCloseTo(-3.01 + 10 * Math.log10(0.1 / 0.4), 0);
  });

  it('conta amostras saturadas depois da quantização', () => {
    const x = new Float32Array([0, 0.5, 0.9995, -1, 1.2]);
    expect(medir([x]).saturadas).toBe(3);
  });
});

describe('sfx-propostas: convolução', () => {
  it('convolver com impulso atrasado só desloca', () => {
    const x = new Float32Array([1, 2, 3]), h = new Float32Array([0, 0, 1]);
    expect(Array.from(convolver(x, h)).map((v) => Math.round(v * 1e6) / 1e6 + 0)).toEqual([0, 0, 1, 2, 3]);
  });
});
