// claude---(cpu-esperta) a CPU esperta (src/game/cpu-esperta.ts): o triângulo por situação, os níveis e o padrão (nível 0 = a de sempre)
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarControles } from '../../src/content/compilar-controles.ts';
import { Controles } from '../../src/game/controles.ts';
import { decidirCpu } from '../../src/game/cpu.ts';
import { criarPrng } from '../../src/core/prng.ts';
import type { CorpoFoto, FaseInvestida, Foto, ParamsControles } from '../../src/game/controles-tipos.ts';

const dados = await carregarDadosNode();
const PADRAO: ParamsControles = compilarControles(dados)!;
const TODOS = { investida: { ...PADRAO.investida, ligado: 1 }, bloqueio: { ...PADRAO.bloqueio, ligado: 1 }, desvio: { ...PADRAO.desvio, ligado: 1 } };
const com = (nivel: number, mais: Partial<ParamsControles['cpu']> = {}): ParamsControles => (
  { ...PADRAO, ...TODOS, cpu: { ...PADRAO.cpu, nivel, erroFacil: 0, erroMedio: 0, erroDificil: 0, ...mais } }
);
const corpo = (x: number, z: number, mais: Partial<CorpoFoto> = {}): CorpoFoto => (
  { ativo: true, x, z, vx: 0, vz: 0, giro: 400, massa: 0.04, golpe: null, ...mais }
);
const foto = (a: CorpoFoto, b: CorpoFoto, tick = 0): Foto => ({ tick, dt: 1 / 2000, raioFora: 0.18, corpos: [a, b] });
/** a CPU é o lado 1; `fase`: a fase da Investida do rival (lado 0) */
const decide = (
  p: ParamsControles, f: Foto, fase: FaseInvestida | null = null, barra = 1, semente = 1
) => decidirCpu(1, f, barra, p, criarPrng(semente), [fase, null]);

describe('o triângulo, por situação (nível difícil, sem erro)', () => {
  const p = com(3), perto = foto(corpo(0, 0), corpo(0.1, 0));
  it.each(['preparando', 'investindo'] as const)('o rival entra na Investida (%s) e está perto: Bloqueio', (fase) => {
    expect(decide(p, perto, fase)).toBe('bloqueio');
  });
  it('rival investindo mas longe: não gasta barra', () => {
    expect(decide(p, foto(corpo(-0.3, 0), corpo(0.03, 0)), 'investindo')).toBeNull();
  });
  it('sem barra para o Bloqueio mas com para o Desvio: Desvio', () => {
    expect(decide(p, perto, 'investindo', 0.5)).toBe('desvio'); // Desvio custa 0,45; Bloqueio 0,65
  });
  it('perto da borda: Desvio', () => {
    expect(decide(p, foto(corpo(0.05, 0), corpo(0.14, 0.0))), 'o lado 1 está em r = 0,14 > 0,72 × 0,18').toBe('desvio');
  });
  it('rival vindo rápido e perto: Desvio (o médio; o difícil guarda a barra para a Investida, ver "Investida por nível")', () => {
    expect(decide(com(2), foto(corpo(0, 0, { vx: 0.9 }), corpo(0.1, 0)))).toBe('desvio');
  });
  it('rival recuperando (exposto) e ao alcance: Investida', () => {
    expect(decide(p, perto, 'recuperando')).toBe('investida');
  });
  it('rival lento e ao alcance: Investida; rival médio (nem lento nem rápido): nada', () => {
    expect(decide(p, perto)).toBe('investida');
    expect(decide(p, foto(corpo(0, 0, { vx: 0.5 }), corpo(0.1, 0)))).toBeNull(); // claude---(consertos-pequenos) o "lento" do difícil é 3 × velLenta = 0,45 m/s
  });
  it('rival longe e parado: nada', () => {
    expect(decide(p, foto(corpo(-0.3, 0), corpo(0.03, 0)))).toBeNull();
  });
  it('golpe em curso, Investida minha em fase ou bey fora: nada', () => {
    expect(decide(p, foto(corpo(0, 0), corpo(0.1, 0, { golpe: 'desvio' })), 'investindo')).toBeNull();
    expect(decidirCpu(1, perto, 1, p, criarPrng(1), [null, 'preparando'])).toBeNull();
    expect(decide(p, foto(corpo(0, 0, { ativo: false }), corpo(0.1, 0)))).toBeNull();
  });
});

describe('os níveis', () => {
  it('a chance de erro: com erro 1 a CPU fica sem ação; sem erro age', () => {
    const f = foto(corpo(0, 0), corpo(0.1, 0));
    expect(decide(com(3, { erroDificil: 1 }), f, 'investindo')).toBeNull();
    expect(decide(com(3), f, 'investindo')).toBe('bloqueio');
  });
  it('o fácil ataca sem ler o rival; o difícil espera a hora certa', () => {
    const f = foto(corpo(0, 0, { vx: 0.5 }), corpo(0.1, 0));
    expect(decide(com(1), f)).toBe('investida');
    expect(decide(com(3), f)).toBeNull();
  });
  it('o fácil nem sempre bloqueia (pBloqueio); o difícil sempre', () => {
    const f = foto(corpo(0, 0), corpo(0.1, 0));
    const r = (n: number) => Array.from({ length: 40 }, (_, s) => decide(com(n), f, 'investindo', 1, s + 1));
    expect(new Set(r(1)).size).toBe(2);
    expect(new Set(r(3))).toEqual(new Set(['bloqueio']));
  });
  it('o tempo de reação é a cadência: o difícil decide mais vezes que o fácil', () => {
    const conta = (n: number): number => {
      const c = new Controles(com(n), 7, [false, true]);
      let k = 0;
      for (let t = 0; t < 4000; t++) {
        c.aoTick(foto(corpo(0, 0), corpo(0.1, 0, { vx: 0 }), t), []);
        if (c.ver().ultimo !== null) { k++; c.encerrar(); }
      }
      return k;
    };
    expect(conta(3)).toBeGreaterThanOrEqual(conta(1));
  });
  it('determinística: a mesma semente, a mesma sequência de golpes', () => {
    const roda = (): string => {
      const c = new Controles(com(2, { erroMedio: 0.3 }), 99, [false, true]);
      const s: string[] = [];
      for (let t = 0; t < 6000; t++) {
        c.aoTick(foto(corpo(0, 0), corpo(0.1, 0), t), []); s.push(String(c.ver().ultimo?.golpe) + (c.ver().ultimo?.tick ?? ''));
      }
      return s.join();
    };
    expect(roda()).toBe(roda());
  });
});

describe('o padrão é a CPU de hoje', () => {
  it('nível 0 no tuning, e decidirCpu nível 0 não olha as fases', () => {
    expect(PADRAO.cpu.nivel).toBe(0);
    const p = { ...com(0), cpu: { ...com(0).cpu, erroLeitura: 0 } };
    const f = foto(corpo(0, 0, { golpe: 'investida' }), corpo(0.1, 0));
    expect(decidirCpu(1, f, 1, p, criarPrng(3))).toBe(decidirCpu(1, f, 1, p, criarPrng(3), ['recuperando', 'preparando']));
  });
});

// claude---(consertos-pequenos) a frequência de Investida cresce com o nível: o "lento" é velLenta × (1, 2, 3) e a barra sobra para ela
describe('Investida por nível (frequência crescente)', () => {
  const alvo = (vx: number) => foto(corpo(0, 0, { vx }), corpo(0.1, 0)); // rival ao alcance, com velocidade vx (m/s; velLenta = 0,15)
  it('rival a 0,25 m/s (acima do velLenta de 0,15): médio e difícil investem, e o fácil também (ramo próprio)', () => {
    expect(decide(com(2), alvo(0.25))).toBe('investida');
    expect(decide(com(3), alvo(0.25))).toBe('investida');
    expect(decide(com(1, { erroFacil: 0 }), alvo(0.25))).toBe('investida'); // o fácil ataca sem ler o rival (ramo próprio)
  });
  it('rival a 0,4 m/s: médio e difícil leem como lento (3 × 0,15 = 0,45); a 0,5 nenhum', () => {
    expect(decide(com(2), alvo(0.4))).toBe('investida');
    expect(decide(com(3), alvo(0.4))).toBe('investida');
    expect(decide(com(2), alvo(0.5))).toBeNull();
  });
  it('rival rápido e perto: o Desvio só gasta a barra que sobra além da guarda de Investida (médio ½, difícil 1)', () => {
    const rapido = alvo(0.9);
    expect(decide(com(2), rapido, null, 1)).toBe('desvio'); // 1 − 0,45 = 0,55 ≥ 0,5
    expect(decide(com(2), rapido, null, 0.9)).toBeNull(); // 0,45 < 0,5: guarda a barra
    expect(decide(com(3), rapido, null, 1)).toBeNull(); // 0,55 < 1: o difícil guarda para a Investida
    expect(decide(com(3), foto(corpo(0.05, 0, { vx: 0.9 }), corpo(0.14, 0)), null, 1)).toBe('desvio'); // mas na borda o Desvio vale sempre
  });
});
