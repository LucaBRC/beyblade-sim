// claude---(coice-falso)
// Coice falso bey × bey: a velocidade normal de chegada não pode vir do giro de uma borda circular.
// Numa borda circular girando em torno do próprio eixo a superfície não sai do lugar: na tangência a normal
// é ⊥ à tangente da borda e (ω × r)·n = 0 (o mesmo que contato-roda-chao.ts faz no chão). Sem atrito, o
// giro da roda circular não muda nada no choque com a outra.
import { describe, it, expect } from 'vitest';
import type { Corpo } from '../../src/sim/corpo.ts';
import { R0, cenaDuasRodas, contornoLobo, passoComPontos } from './apoio-coice.ts';
import type { Roda } from './apoio-coice.ts';

const GRAU = Math.PI / 180;

describe('coice falso: duas rodas circulares (referência analítica)', () => {
  // encostadas (folga 0) e sem avanço: não há velocidade normal, então não pode haver impulso nem subida
  const casos: [string, Roda, Roda][] = [
    ['mesmo sentido', { contorno: contornoLobo(128), omega: 500, x: 0 }, { contorno: contornoLobo(128), omega: 500, x: 2 * R0 }],
    ['sentidos opostos', { contorno: contornoLobo(128), omega: 500, x: 0 }, { contorno: contornoLobo(128), omega: -500, x: 2 * R0 }],
    ['eixos inclinados 5° para o mesmo lado', { contorno: contornoLobo(128), omega: 500, x: 0, inclinacao: 5 * GRAU },
      { contorno: contornoLobo(128), omega: 500, x: 2 * R0, inclinacao: 5 * GRAU }],
    ['B 4 mm mais alta (faixas da borda)', { contorno: contornoLobo(128), omega: 500, x: 0 }, { contorno: contornoLobo(128), omega: 500, x: 2 * R0, y: 0.004 }],
    ['raios diferentes (22 e 18 mm)', { contorno: contornoLobo(128), omega: 500, x: 0 },
      { contorno: contornoLobo(128, 0, -1, -1, 0.018), omega: -500, x: R0 + 0.018 }],
  ];
  for (const [nome, a, b] of casos) {
    it(`${nome}: Σjn = 0 e nenhuma ganha velocidade (200 ticks)`, () => {
      const m = cenaDuasRodas(a, b);
      let J = 0, dv = 0;
      for (let t = 0; t < 200; t++) {
        J += passoComPontos(m).reduce((s, p) => s + p.jn, 0);
        const [ca, cb] = m.corpos as [Corpo, Corpo];
        dv = Math.max(dv, Math.hypot(ca.v.x - cb.v.x, ca.v.y - cb.v.y, ca.v.z - cb.v.z));
      }
      expect(J).toBeLessThan(1e-9);
      expect(dv).toBeLessThan(1e-9);
    });
  }
});

/** Lobo de 1 mm e 10° em A (1440 amostras: flanco de 0,25°) começando a `fase` graus; B circular a 0,5 mm de folga. */
function cenaLobo(omegaB: number, fase = 20, I1?: number) {
  const n = 1440, de = Math.round((n * fase) / 360);
  return cenaDuasRodas({ contorno: contornoLobo(n, 0.001, de, de + 40), omega: 500, x: 0 },
    { contorno: contornoLobo(128), omega: omegaB, x: 2 * R0 + 0.0005, ...(I1 === undefined ? {} : { I1 }) });
}

/** Até o 1º tick com impulso: o tick, o Σjn dele e o vx de B logo depois (antes de o choque inclinar B). */
function primeiroGolpe(omegaB: number, fase: number, ticks = 60) {
  const m = cenaLobo(omegaB, fase);
  for (let t = 0; t < ticks; t++) {
    const pontos = passoComPontos(m);
    if (pontos.length) return { tick: t, J: pontos.reduce((s, p) => s + p.jn, 0), dvx: (m.corpos[1] as Corpo).v.x };
  }
  return { tick: -1, J: 0, dvx: 0 };
}

describe('coice falso: lobo × roda circular, sem atrito', () => {
  for (const fase of [20, 33]) {
    it(`fase ${fase}°: o giro da roda circular (+10, +500, −500 rad/s) não muda o 1º golpe do lobo`, () => {
      const ref = primeiroGolpe(10, fase);
      expect(ref.J).toBeGreaterThan(0);
      for (const omegaB of [500, -500]) {
        const p = primeiroGolpe(omegaB, fase);
        expect(p.tick).toBe(ref.tick);
        expect(Math.abs(p.J - ref.J)).toBeLessThan(0.05 * ref.J);
        expect(Math.abs(p.dvx - ref.dvx)).toBeLessThan(0.05 * Math.abs(ref.dvx));
      }
    });

    it(`fase ${fase}°: em todo ponto com impulso, o giro da roda circular em torno do eixo não entra na velocidade normal`, () => {
      // B é circular em toda faixa: ((giro_B·eixo_B) × r_B)·n = 0 a menos do arredondamento (|ω|·|r|·1e-15 ≈ 1e-14 m/s).
      // B com o eixo rígido (I1 enorme): o bamboleio do 1º golpe tiraria os eixos do paralelo, e aí, com as duas
      // bordas circulares no ponto, a normal de A já não é ⊥ à tangente de B (resto de ~1e-4 m/s, fora deste teste).
      for (const omegaB of [10, 500, -500]) {
        const m = cenaLobo(omegaB, fase, 1);
        for (let t = 0; t < 60; t++) for (const p of passoComPontos(m)) expect(Math.abs(p.vnEixoB)).toBeLessThan(1e-9);
      }
    });
  }
});
