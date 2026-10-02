// claude---(testes-placar)
// Comportamento 21: placar da saga Metal. O sim relata fatos; o game decide a rodada e a partida.
import { describe, it, expect } from 'vitest';
import type { Fato } from '../../src/sim/comandos.ts';
import { resultadoDaRodada, somarRodada, PLACAR_INICIAL } from '../../src/game/placar.ts';
import type { Regras } from '../../src/game/placar.ts';

const REGRAS: Regras = { pontosRingOut: 1, pontosSleepOut: 1, pontosParaVencer: 3 };
const lancou = (corpo: number): Fato => ({ tick: 0, tipo: 'lancou', corpo });

describe('placar', () => {
  it('rodada sem eliminação ainda não tem resultado', () => {
    expect(resultadoDaRodada([lancou(0), lancou(1)], REGRAS)).toBeNull();
  });

  it('ring out: quem saiu perde; o choque não conta', () => {
    const fatos: Fato[] = [
      lancou(0), lancou(1),
      { tick: 900, tipo: 'choque', a: 0, b: 1, impulso: 0.01, materiais: ['metal', 'metal'] },
      { tick: 1000, tipo: 'saiu', corpo: 1, saida: 2 },
    ];
    expect(resultadoDaRodada(fatos, REGRAS)).toEqual({ vencedor: 0, finalizacao: 'ring-out', tick: 1000, pontos: 1 });
  });

  it('sleep out: quem parou primeiro perde, qualquer que seja o motivo da parada', () => {
    const fatos: Fato[] = [
      lancou(0), lancou(1),
      { tick: 5000, tipo: 'parou', corpo: 0, motivo: 'tombou' },
      { tick: 6000, tipo: 'parou', corpo: 1, motivo: 'sem-giro' },
    ];
    expect(resultadoDaRodada(fatos, REGRAS)).toEqual({ vencedor: 1, finalizacao: 'sleep-out', tick: 5000, pontos: 1 });
  });

  it('os dois eliminados no mesmo tick: empate, sem ponto (relança)', () => {
    const fatos: Fato[] = [
      lancou(0), lancou(1),
      { tick: 7000, tipo: 'parou', corpo: 0, motivo: 'sem-giro' },
      { tick: 7000, tipo: 'saiu', corpo: 1, saida: null },
    ];
    expect(resultadoDaRodada(fatos, REGRAS)).toEqual({ vencedor: null, finalizacao: 'empate', tick: 7000, pontos: 0 });
  });

  it('a ordem dos fatos no array não importa, só o tick', () => {
    const fatos: Fato[] = [
      { tick: 3000, tipo: 'parou', corpo: 1, motivo: 'sem-giro' },
      { tick: 2000, tipo: 'saiu', corpo: 0, saida: 0 },
      lancou(0), lancou(1),
    ];
    expect(resultadoDaRodada(fatos, REGRAS)).toMatchObject({ vencedor: 1, finalizacao: 'ring-out', tick: 2000 });
  });

  it('os pontos vêm das regras', () => {
    const regras: Regras = { pontosRingOut: 2, pontosSleepOut: 1, pontosParaVencer: 5 };
    const fatos: Fato[] = [lancou(0), lancou(1), { tick: 10, tipo: 'saiu', corpo: 0, saida: 1 }];
    expect(resultadoDaRodada(fatos, regras)?.pontos).toBe(2);
  });

  it('a partida vai até a pontuação das regras; empate não soma', () => {
    let p = PLACAR_INICIAL;
    p = somarRodada(p, { vencedor: 0, finalizacao: 'ring-out', tick: 1, pontos: 1 }, REGRAS);
    p = somarRodada(p, { vencedor: null, finalizacao: 'empate', tick: 1, pontos: 0 }, REGRAS);
    p = somarRodada(p, { vencedor: 1, finalizacao: 'sleep-out', tick: 1, pontos: 1 }, REGRAS);
    p = somarRodada(p, { vencedor: 0, finalizacao: 'sleep-out', tick: 1, pontos: 1 }, REGRAS);
    expect(p.pontos).toEqual([2, 1]);
    expect(p.vencedor).toBeNull();
    p = somarRodada(p, { vencedor: 0, finalizacao: 'ring-out', tick: 1, pontos: 1 }, REGRAS);
    expect(p.pontos).toEqual([3, 1]);
    expect(p.vencedor).toBe(0);
    expect(p.rodadas).toHaveLength(5);
    expect(() => somarRodada(p, { vencedor: 1, finalizacao: 'ring-out', tick: 1, pontos: 1 }, REGRAS)).toThrow('acabou');
  });
});
