// claude---(testes-sim)
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { giro, eixo } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo, hashMundo, inclinacao, DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { specTeste, lancamentoParado } from './apoio.ts';
import { v } from '../../src/core/vec3.ts';
import { rotate } from '../../src/core/quat.ts';

const grau = Math.PI / 180;

function rodar(segundos: number, semente = 1, inclinacao = 5 * grau) {
  const m = criarMundo({ chao: criarChaoPlano(), beys: [specTeste({ ponta: { forma: 'flat', raio: 0.003, atrito: 0.4, raioGiro: 0.0003 } })], semente });
  enfileirar(m, { tick: 10, tipo: 'lancar', corpo: 0, params: { ...lancamentoParado(500, inclinacao), velocidade: 0.3, alturaQueda: 0.005 } });
  const fatos: Fato[] = [];
  for (let i = 0; i < segundos / DT; i++) fatos.push(...passo(m));
  return { m, fatos };
}

describe('mundo', () => {
  it('o lançamento entra pela fila no tick marcado e vira fato', () => {
    const { m, fatos } = rodar(0.01);
    expect(fatos[0]).toEqual({ tick: 10, tipo: 'lancou', corpo: 0 });
    expect(m.corpos[0]!.ativo).toBe(true);
  });

  it('giro direito: ω aponta para baixo do eixo (horário visto de cima)', () => {
    const { m } = rodar(0.01);
    const c = m.corpos[0]!;
    expect(giro(c)).toBeLessThan(0);
    expect(eixo(c).y).toBeGreaterThan(0.99);
  });

  it('em queda livre, antes de tocar, cai com a gravidade', () => {
    const m = criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1 });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...lancamentoParado(500), alturaQueda: 0.1 } });
    passo(m);
    const y0 = m.corpos[0]!.p.y;
    for (let i = 0; i < 100; i++) passo(m);
    // Euler semi-implícito (v primeiro, depois p): em n passos, Δy = −g·dt²·(n(n+1)/2 + n)
    const n = 100;
    expect(m.corpos[0]!.p.y - y0).toBeCloseTo(-GRAVIDADE * DT * DT * (n * (n + 1) / 2 + n), 12);
  });

  it('não aceita comando para um tick que já passou nem para corpo inexistente', () => {
    const { m } = rodar(0.01);
    expect(() => enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(1) })).toThrow('já está');
    expect(() => enfileirar(m, { tick: 99, tipo: 'lancar', corpo: 5, params: lancamentoParado(1) })).toThrow('não existe');
  });

  // claude---(sim-impulsos) 1B: a roda tem contato de verdade. O bey que perde giro deita na borda da roda
  // (no ângulo de repouso, atan(15/22) ≈ 34°) e o sleep out vem da física: o atrito da borda tira o giro.
  it('perdendo giro para o ar, cai abaixo do giro crítico, deita na borda da roda e para de girar', () => {
    const m = criarMundo({
      chao: criarChaoPlano(), beys: [specTeste({ ar: { c: 4e-7 } })], semente: 1, // claude---(ar-geometrico) c·√150 = 5e-6·150/150 do torque linear antigo
      materiais: tabelaUniforme({ atrito: 0.3, restituicao: 0 }),
    });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(150, 3 * grau) });
    const fatos: Fato[] = [];
    for (let i = 0; i < 5 / DT; i++) {
      fatos.push(...passo(m));
      if (!m.corpos[0]!.ativo) break;
    }
    expect(fatos.at(-1)).toMatchObject({ tipo: 'parou', corpo: 0, motivo: 'sem-giro' });
    expect(Math.abs(inclinacao(m.corpos[0]!) - Math.atan2(0.015, 0.022))).toBeLessThan(2 * grau);
  });

  it('virado (inclinação acima de 60° com a roda no chão), tomba na hora', () => {
    const m = criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1 });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(300, 80 * grau) });
    expect(passo(m)).toContainEqual({ tick: 0, tipo: 'parou', corpo: 0, motivo: 'tombou' });
  });

  it('lançado quase sem giro, para no primeiro tick por falta de giro', () => {
    const m = criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1 });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(1) });
    expect(passo(m)).toEqual([
      { tick: 0, tipo: 'lancou', corpo: 0 },
      { tick: 0, tipo: 'parou', corpo: 0, motivo: 'sem-giro' },
    ]);
  });

  it('determinismo: mesma semente e mesmos comandos dão o mesmo hash', () => {
    expect(hashMundo(rodar(1, 7).m)).toBe(hashMundo(rodar(1, 7).m));
    expect(hashMundo(rodar(1, 7).m)).not.toBe(hashMundo(rodar(1, 8).m));
  });
});

// claude---(fase-lancamento) a fase gira a roda em torno do próprio eixo, sem mexer no eixo
describe('lançamento com fase', () => {
  it('em pé, a fase gira o x do corpo em torno da vertical; o eixo continua em pé', () => {
    for (const fase of [0, 1, 4]) {
      const m = criarMundo({ chao: criarChaoPlano(0), beys: [specTeste()], semente: 1 });
      enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...lancamentoParado(0), fase } }); // sem giro: o tick não gira a roda
      passo(m);
      const c = m.corpos[0]!;
      const x = rotate(c.q, v(1, 0, 0));
      expect(x.x).toBeCloseTo(Math.cos(fase), 6);
      expect(x.z).toBeCloseTo(-Math.sin(fase), 6);
      expect(eixo(c).y).toBeCloseTo(1, 6);
    }
  });
});

