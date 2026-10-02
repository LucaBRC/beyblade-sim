// claude---(oraculo-mujoco)
// Cenário 1 no nosso sim: pião pesado na ponta de bola, inclinado, solto parado (sem precessão inicial).
// Medida igual à do portão (tests/sim/giroscopio.test.ts): descarta o começo, desenrola o azimute do
// eixo e divide pelo tempo; ω3 é a média. Nutação: no trecho descartado (ver medirNutacao).
// Deriva: quanto o fundo da ponta andou no chão.

import { criarChaoPlano } from '../../sim/chao.ts';
import { eixo, giro } from '../../sim/corpo.ts';
import { criarMundo, enfileirar, passo, inclinacao, fundoDaPonta, DT } from '../../sim/mundo.ts';
import { CENARIOS, specDoOraculo } from './parametros.ts';
import type { CorpoDoOraculo } from './parametros.ts';

export interface Nutacao {
  /** primeiro mínimo da inclinação menos a inicial, rad (negativa: o pião sobe) */
  excursao: number;
  /** máximo seguinte menos o primeiro mínimo, rad; null se não oscila */
  picoAPico: number | null;
  /** π / (tempo do primeiro mínimo ao máximo seguinte), rad/s; null se não oscila */
  frequencia: number | null;
}

export interface ResultadoPrecessao {
  raio: number;
  /** taxa de precessão medida, rad/s (módulo) */
  precessao: number;
  omega3: number;
  nutacao: Nutacao;
  /** deslocamento horizontal do fundo da ponta do começo ao fim, m */
  deriva: number;
}

/** Primeira oscilação da série de inclinação (passo dt, desde o primeiro passo), inicial th0.
 * Amostra a cada 1 ms, extremos refinados por parábola; mesma conta do lado Python (oraculo/cenarios/comum.py). */
export function medirNutacao(serie: readonly number[], dt: number, th0: number): Nutacao {
  const k = Math.max(1, Math.round(0.001 / dt));
  const s = serie.filter((_, i) => (i + 1) % k === 0);
  const ext = (i: number, sinal: number) => sinal * s[i]! < sinal * s[i - 1]! && sinal * s[i]! <= sinal * s[i + 1]!;
  let iMin = -1, iMax = -1;
  for (let i = 1; i < s.length - 1 && iMin < 0; i++) if (ext(i, 1)) iMin = i;
  for (let i = iMin + 1; iMin > 0 && i < s.length - 1 && iMax < 0; i++) if (ext(i, -1)) iMax = i;
  if (iMin < 0 || iMax < 0) return { excursao: Math.min(...s) - th0, picoAPico: null, frequencia: null };
  // vértice da parábola por três pontos: o extremo entre amostras
  const vert = (i: number) => i + (0.5 * (s[i - 1]! - s[i + 1]!)) / (s[i - 1]! - 2 * s[i]! + s[i + 1]!);
  return { excursao: s[iMin]! - th0, picoAPico: s[iMax]! - s[iMin]!, frequencia: Math.PI / ((vert(iMax) - vert(iMin)) * k * dt) };
}

export function nossoPrecessao(corpo: CorpoDoOraculo, raio: number): ResultadoPrecessao {
  const P = CENARIOS.precessao;
  const spec = specDoOraculo(corpo, { forma: 'bola', raio, atrito: P.atrito, raioGiro: 0 });
  const m = criarMundo({ chao: criarChaoPlano(), beys: [spec], semente: 1 });
  enfileirar(m, {
    tick: 0, tipo: 'lancar', corpo: 0,
    params: { x: 0, z: 0, inclinacao: (P.inclinacaoGraus * Math.PI) / 180, direcao: 0, velocidade: 0, omega: P.omega, alturaQueda: 0 },
  });
  const c = m.corpos[0]!;
  const descarte = Math.round(P.descarte / DT);
  let azimute = 0, anterior = NaN, w3 = 0, contagem = 0;
  const incl: number[] = [];
  let inicio = { x: 0, z: 0 };
  for (let i = 1; i <= Math.round(P.segundos / DT); i++) {
    passo(m);
    if (i === 1) { const f = fundoDaPonta(c); inicio = { x: f.x, z: f.z }; }
    if (i <= descarte) { incl.push(inclinacao(c)); continue; }
    const u = eixo(c);
    const a = Math.atan2(u.z, u.x);
    if (!Number.isNaN(anterior)) {
      let d = a - anterior;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      azimute += d;
    }
    anterior = a;
    w3 += Math.abs(giro(c));
    contagem++;
  }
  const fim = fundoDaPonta(c);
  return {
    raio,
    precessao: Math.abs(azimute) / ((contagem - 1) * DT),
    omega3: w3 / contagem,
    nutacao: medirNutacao(incl, DT, (P.inclinacaoGraus * Math.PI) / 180),
    deriva: Math.hypot(fim.x - inicio.x, fim.z - inicio.z),
  };
}
