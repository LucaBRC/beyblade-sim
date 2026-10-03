// claude---(sfx-gemini)
import { describe, it, expect } from 'vitest';
import { rpmDe, mixGiro } from '../../src/tools/visao/sfx/giro.ts';
import { VOLUME_BASE, GIRO } from '../../src/tools/visao/sfx/config.ts';

describe('sfx-giro', () => {
  it('rpmDe calcula abs * 60 / 2pi', () => {
    expect(rpmDe(100)).toBeCloseTo(100 * 60 / (2 * Math.PI));
    expect(rpmDe(-100)).toBeCloseTo(100 * 60 / (2 * Math.PI));
  });

  it('rpm 0 resulta em ganho 0 para todas as vozes', () => {
    const vozes = mixGiro(0, 10000);
    for (const v of vozes) {
      expect(v.ganho).toBe(0);
    }
  });

  it('nos nominais (2000, 5000, 8000), apenas a voz correta soa com ganho total interpolado, taxa 1', () => {
    const v8 = mixGiro(8000, 8000);
    expect(v8[0]?.ganho).toBe(0);
    expect(v8[1]?.ganho).toBe(0);
    expect(v8[2]?.ganho).toBeCloseTo(VOLUME_BASE.giro);
    expect(v8[2]?.taxa).toBe(1);

    const volGeral5k = VOLUME_BASE.giro * Math.sqrt(5000 / 8000);
    const v5 = mixGiro(5000, 8000);
    expect(v5[0]?.ganho).toBe(0);
    expect(v5[1]?.ganho).toBeCloseTo(volGeral5k);
    expect(v5[1]?.taxa).toBe(1);
    expect(v5[2]?.ganho).toBe(0);
  });

  it('no meio do caminho soma potencia constante g1^2 + g2^2 ≈ fator^2', () => {
    const rpm = 3500;
    const ref = 8000;
    const vozes = mixGiro(rpm, ref);
    
    expect(vozes[2]?.ganho).toBe(0);
    
    const g1 = vozes[0]!.ganho;
    const g2 = vozes[1]!.ganho;
    const gT = Math.sqrt(g1 * g1 + g2 * g2);
    
    const volGeral = VOLUME_BASE.giro * Math.sqrt(rpm / ref);
    expect(gT).toBeCloseTo(volGeral);
  });

  it('abaixo de 2000 e acima de 8000 soa apenas uma voz com taxa variando limitadamente', () => {
    const v1000 = mixGiro(1000, 8000);
    expect(v1000[0]!.ganho).toBeGreaterThan(0);
    expect(v1000[1]!.ganho).toBe(0);
    expect(v1000[2]!.ganho).toBe(0);
    expect(v1000[0]!.taxa).toBe(0.5);

    const v500 = mixGiro(500, 8000);
    expect(v500[0]!.taxa).toBe(GIRO.taxaMin);

    const v10000 = mixGiro(10000, 8000);
    expect(v10000[0]!.ganho).toBe(0);
    expect(v10000[1]!.ganho).toBe(0);
    expect(v10000[2]!.ganho).toBeGreaterThan(0);
    expect(v10000[2]!.taxa).toBe(10000 / 8000);
  });

  it('varredura de 0 a 12000: ganhos nao negativos e soma dos quadrados = volumeGeral^2', () => {
    const ref = 8000;
    for (let rpm = 0; rpm <= 12000; rpm += 150) {
      const vozes = mixGiro(rpm, ref);
      let somaQuad = 0;
      for (const v of vozes) {
        expect(v.ganho).toBeGreaterThanOrEqual(0); // nunca inverte a fase
        somaQuad += v.ganho * v.ganho;
      }
      
      const rpmRelativo = Math.max(0, Math.min(1, rpm / ref));
      const volumeGeral = VOLUME_BASE.giro * Math.sqrt(rpmRelativo);
      const volumeQuad = volumeGeral * volumeGeral;
      
      // se nao for quase igual, mostre erro claro; tolerância 1e-9
      expect(Math.abs(somaQuad - volumeQuad)).toBeLessThan(1e-9);
    }
  });
});
