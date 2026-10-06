// claude---(fidelidade-duelo)
// Comportamentos de duelo: 9 (estilo de lançamento), 10b (órbitas opostas no primeiro choque; o 10a é o solo), 21 (placar),
// 22 (duração) e 23 (variância de vencedor). Métricas e limites do plano 1B, fixados antes da calibração.
import { describe, it, expect } from 'vitest';
import { rodarDuelo } from '../../src/tools/bancada/duelo.ts';
import type { Duelo } from '../../src/tools/bancada/duelo.ts';
import type { Estilo } from '../../src/tools/bancada/lancamentos.ts';
import { DT } from '../../src/sim/mundo.ts';
import { giro } from '../../src/sim/corpo.ts'; // claude---(fidelidade-honesta)
import { somarRodada, PLACAR_INICIAL } from '../../src/game/placar.ts'; // claude---(fidelidade-honesta)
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
  // claude---(fidelidade-honesta) antes: "nenhum duelo bate no teto de 300 s", que o rodarDuelo garante sozinho (para no
  // 1º parou/saiu). Agora confere o PLACAR (spec §7.21: over finish = ring out, sleep out, empate, sem burst) contra os
  // fatos e contra o estado do mundo no tick da decisão: quem perdeu saiu da arena (ring out) ou parou; quem ganhou está em jogo.
  it('21. placar da rodada (50 duelos): o 1º a sair/parar perde, os pontos são os das regras, o vencedor segue em jogo, e a partida fecha em 3', () => {
    const lote = duelos.slice(0, 50), R = banc.regras, raioFora = banc.arena.raioFora;
    const erros: string[] = [], fins: Record<string, number> = {};
    let placar = PLACAR_INICIAL;
    lote.forEach((d, i) => {
      const r = d.resultado, falha = (m: string) => erros.push(`duelo ${i + 1}: ${m}`);
      if (!r) return falha('sem resultado (bateu no teto)');
      fins[r.finalizacao] = (fins[r.finalizacao] ?? 0) + 1;
      const elim = d.fatos.filter((f) => f.tipo === 'saiu' || f.tipo === 'parou');
      const tick = Math.min(...elim.map((f) => f.tick)), primeiros = elim.filter((f) => f.tick === tick);
      if (r.tick !== tick || d.mundo.tick !== tick + 1) falha(`tick do resultado ${r.tick}, do mundo ${d.mundo.tick}, da 1ª eliminação ${tick} (o mundo já contou o passo: tick + 1)`);
      if (new Set(primeiros.map((f) => f.corpo)).size === 2) {
        if (r.finalizacao !== 'empate' || r.vencedor !== null || r.pontos !== 0) falha(`os dois saíram no tick ${tick} e não foi empate (${r.finalizacao})`);
      } else {
        const f = primeiros[0]!, perdedor = f.corpo, ganhador = 1 - perdedor;
        if (r.vencedor !== ganhador) falha(`perdedor ${perdedor}, vencedor registrado ${r.vencedor}`);
        if (r.finalizacao !== (f.tipo === 'saiu' ? 'ring-out' : 'sleep-out')) falha(`${f.tipo} virou ${r.finalizacao}`);
        if (r.pontos !== (f.tipo === 'saiu' ? R.pontosRingOut : R.pontosSleepOut)) falha(`pontos ${r.pontos}`);
        const g = d.mundo.corpos[ganhador]!, l = d.mundo.corpos[perdedor]!;
        if (!g.ativo || Math.hypot(g.p.x, g.p.z) > raioFora || Math.abs(giro(g)) <= 0) falha('o vencedor não está em jogo no tick da decisão');
        if (f.tipo === 'saiu' && Math.hypot(l.p.x, l.p.z) <= raioFora) falha('ring out com o bey dentro do raio de fora');
      }
      if (placar.vencedor === null) placar = somarRodada(placar, r, R);
    });
    registrar(21, `50 duelos: ${['ring-out', 'sleep-out', 'empate'].map((k) => `${k} ${fins[k] ?? 0}`).join(', ')}; ` +
      `partida: ${placar.pontos.join(' × ')} em ${placar.rodadas.length} rodadas (vencedor ${placar.vencedor}); ${erros.length} erros`);
    expect(erros).toEqual([]);
    expect(Object.keys(fins).every((k) => ['ring-out', 'sleep-out', 'empate'].includes(k))).toBe(true); // sem burst nem tempo
    expect(placar.vencedor).not.toBeNull(); // 50 rodadas bastam para alguém chegar a pontosParaVencer
    expect(Math.max(...placar.pontos)).toBeGreaterThanOrEqual(R.pontosParaVencer);
    expect(Math.min(...placar.pontos)).toBeLessThan(R.pontosParaVencer);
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

  it('10b. no primeiro choque, as velocidades orbitais têm sinais opostos em ≥ 70% das sementes (50)', () => { // claude---(fidelidade-honesta) o 10a é o solo
    const com = orbitas.slice(0, 50).filter((o): o is readonly [number, number] => o !== null);
    const opostos = com.filter(([a, b]) => a * b < 0).length / com.length;
    registrar('10b', `primeiro choque com órbitas opostas: ${(100 * opostos).toFixed(0)}% de ${com.length} duelos com choque`);
    expect(opostos).toBeGreaterThanOrEqual(0.7);
  });

  // claude---(fidelidade-honesta) o critério tinha um "OU" com a diferença de ring out em 20 pontos, que passa por
  // acaso em ~31% (binomial, n = 30) sem efeito nenhum do estilo. Fica só a razão das durações; o ring out segue no relatório.
  it('9. o estilo do Pegasus muda o duelo: a duração média do estilo mais longo é ≥ 1,25× a do mais curto (30 por estilo)', () => {
    const porEstilo = (['normal', 'sliding', 'fraco'] as Estilo[]).map((estilo) => {
      const ds = sementes(30).map((s) => rodarDuelo(banc, PEGASUS, LDRAGO, s, { estiloA: estilo }));
      const media = ds.reduce((a, d) => a + segundos(d), 0) / ds.length;
      const ringOut = ds.filter((d) => d.resultado?.finalizacao === 'ring-out').length / ds.length;
      registrar(9, `${estilo}: duração média ${media.toFixed(1)} s, ring out ${(100 * ringOut).toFixed(0)}%`);
      return { media, ringOut };
    });
    const medias = porEstilo.map((e) => e.media);
    expect(Math.max(...medias)).toBeGreaterThanOrEqual(1.25 * Math.min(...medias));
  });
});
