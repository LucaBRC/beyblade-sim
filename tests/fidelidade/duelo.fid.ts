// claude---(fidelidade-duelo)
// Comportamentos de duelo: 9 (estilo de lançamento), 10 (órbitas opostas no primeiro choque), 21 (placar),
// 22 (duração) e 23 (variância de vencedor). Métricas e limites do plano 1B, fixados antes da calibração.
import { describe, it, expect } from 'vitest';
import { rodarDuelo } from '../../src/tools/bancada/duelo.ts';
import type { Duelo } from '../../src/tools/bancada/duelo.ts';
import type { Estilo } from '../../src/tools/bancada/lancamentos.ts';
import { DT } from '../../src/sim/mundo.ts';
import { banc, PEGASUS, LDRAGO, LEONE, LIBRA, registrar, mediana, sementes } from './apoio.ts';

// os 200 duelos Pegasus × L-Drago servem a 10, 21, 22 e 23; sinal orbital de cada um no primeiro choque
const orbitas: (readonly [number, number] | null)[] = [];
const duelos: Duelo[] = sementes(200).map((s) => {
  let primeiro: readonly [number, number] | null = null;
  const d = rodarDuelo(banc, PEGASUS, LDRAGO, s, {
    aoPasso: (m, fatos) => {
      if (primeiro || !fatos.some((f) => f.tipo === 'choque')) return;
      const orb = (i: number) => { const c = m.corpos[i]!; return Math.sign(c.p.z * c.v.x - c.p.x * c.v.z); };
      primeiro = [orb(0), orb(1)];
    },
  });
  orbitas.push(primeiro);
  return d;
});
const segundos = (d: Duelo) => (d.resultado ? d.resultado.tick : d.ticks) * DT;

describe('fidelidade: duelos', () => {
  it('21. todo duelo termina em ring out, sleep out ou empate antes de 300 s (50 duelos)', () => {
    const fins = duelos.slice(0, 50).map((d) => d.resultado?.finalizacao ?? 'teto');
    registrar(21, `50 duelos: ${['ring-out', 'sleep-out', 'empate', 'teto'].map((f) => `${f} ${fins.filter((x) => x === f).length}`).join(', ')}`);
    expect(fins.includes('teto')).toBe(false);
  });

  it('22. Pegasus × L-Drago dura "segundos" (mediana em [3, 40] s); Libra × Leone dura "minutos" (mediana ≥ 60 s)', () => {
    const pl = mediana(duelos.map(segundos));
    const ll = mediana(sementes(10).map((s) => segundos(rodarDuelo(banc, LIBRA, LEONE, s))));
    registrar(22, `Pegasus × L-Drago: mediana ${pl.toFixed(1)} s (200); Libra × Leone: mediana ${ll.toFixed(1)} s (10)`);
    expect(pl).toBeGreaterThanOrEqual(3);
    expect(pl).toBeLessThanOrEqual(40);
    expect(ll).toBeGreaterThanOrEqual(60);
  });

  it('23. vitórias de Pegasus × L-Drago entre 25% e 75% para cada lado (200 sementes)', () => {
    const p = duelos.filter((d) => d.resultado?.vencedor === 0).length / 200;
    const l = duelos.filter((d) => d.resultado?.vencedor === 1).length / 200;
    registrar(23, `Pegasus ${(100 * p).toFixed(0)}%, L-Drago ${(100 * l).toFixed(0)}%`);
    for (const x of [p, l]) { expect(x).toBeGreaterThanOrEqual(0.25); expect(x).toBeLessThanOrEqual(0.75); }
  });

  it('10. no primeiro choque, as velocidades orbitais têm sinais opostos em ≥ 70% das sementes (50)', () => {
    const com = orbitas.slice(0, 50).filter((o): o is readonly [number, number] => o !== null);
    const opostos = com.filter(([a, b]) => a * b < 0).length / com.length;
    registrar(10, `primeiro choque com órbitas opostas: ${(100 * opostos).toFixed(0)}% de ${com.length} duelos com choque`);
    expect(opostos).toBeGreaterThanOrEqual(0.7);
  });

  it('9. o estilo do Pegasus muda o duelo: duração média ≥ 1,25× ou ring out diferindo ≥ 20 pontos (30 por estilo)', () => {
    const porEstilo = (['normal', 'sliding', 'fraco'] as Estilo[]).map((estilo) => {
      const ds = sementes(30).map((s) => rodarDuelo(banc, PEGASUS, LDRAGO, s, { estiloA: estilo }));
      const media = ds.reduce((a, d) => a + segundos(d), 0) / ds.length;
      const ringOut = ds.filter((d) => d.resultado?.finalizacao === 'ring-out').length / ds.length;
      registrar(9, `${estilo}: duração média ${media.toFixed(1)} s, ring out ${(100 * ringOut).toFixed(0)}%`);
      return { media, ringOut };
    });
    const medias = porEstilo.map((e) => e.media), ros = porEstilo.map((e) => e.ringOut);
    const passa = Math.max(...medias) >= 1.25 * Math.min(...medias) || Math.max(...ros) - Math.min(...ros) >= 0.2;
    expect(passa).toBe(true);
  });
});
