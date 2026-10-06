// claude---(arcade-status) ajustes da revisão (Astra): a devolução do Bloqueio no modelo 2 e o recuo dos status sem o dano extra.
// Testes analíticos: aplicarDano direto, com um par e um impulso postos à mão e um estado novo (sem velocidade "antes", a parcela
// de agressor é 0,5 e o coice do golpe não age).
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { regrasArcade, type AtributosCorpo } from '../../src/regras/arcade.ts';
import { aplicarDano, novoEstadoArcade } from '../../src/regras/arcade-jogo.ts';
import { iniciarGolpe } from '../../src/regras/arcade-golpes.ts';
import { coiceStatus } from '../../src/regras/arcade-status.ts';
import { giro } from '../../src/sim/corpo.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { criarMundo, enfileirar, passo, DT } from '../../src/sim/mundo.ts';
import { golpe } from './arcade-golpes-cena.ts';

const dados = await carregarDadosNode();
const P = 'storm-pegasus-105rf';
/** o corpo 0 (ATK 1,6) bate no 1 (DEF 0,6): ρ do modelo 2 = 2·1,6/(1,6 + 0,6) = 1,4545 */
const CORPOS: AtributosCorpo[] = [{ atk: 1.6, def: 1, sta: 1 }, { atk: 1, def: 0.6, sta: 1 }];
const PAR = [{ i: 0, j: 1, inicio: 0, fim: 1 }];

function doisCorpos() {
  const m = criarMundo({ chao: criarChaoPlano(), beys: [compilarBey(P, dados), compilarBey(P, dados)], semente: 1 });
  const base = { z: 0, inclinacao: 0, direcao: 0, velocidade: 0, omega: 500, alturaQueda: 0.05, fase: 0 };
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.1 } });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.1 } });
  passo(m);
  return m.corpos;
}

describe('revisão: a devolução do Bloqueio com o modelo 2', () => {
  // o agressor (0) perde emI (ρ de 1 contra 1 = 1) + o absorvido pelo bloqueador × devolve × parcela 0,5
  const perdaDoAgressor = (modelo: number): { perda: number; base: number } => {
    const corpos = doisCorpos(), escala = 200, jn = 0.01, base = escala * jn; // 2 rad/s
    const r = regrasArcade({ danoEscala: escala, danoTeto: null, danoRampa: null, corpos: CORPOS, ...(modelo ? { statusModelo: modelo } : {}) });
    const e = novoEstadoArcade(2);
    iniciarGolpe(e.golpes, golpe(1, 'bloqueio', { defesa: 2.4, devolve: 1 }), 0);
    const antes = Math.abs(giro(corpos[0]!));
    aplicarDano(corpos, r, e, PAR, [jn], 0, DT);
    return { perda: antes - Math.abs(giro(corpos[0]!)), base };
  };
  it('modelo 2: o absorvido é a ρ sem a defesa do golpe (1,4545), não emJ·defesa (2,526)', () => {
    const { perda, base } = perdaDoAgressor(2);
    const certo = base * (1 + ((2 * 1.6) / (1.6 + 0.6)) * 0.5), antigo = base * (1 + ((2 * 1.6) / (1.6 + 0.6 * 2.4)) * 2.4 * 0.5);
    expect(perda).toBeCloseTo(certo, 9);
    expect(Math.abs(perda - antigo)).toBeGreaterThan(0.5);
  });
  it('modelo 0: a conta de sempre (emJ·defesa = base·ATK/DEF)', () => {
    const { perda, base } = perdaDoAgressor(0);
    expect(perda).toBeCloseTo(base * (1 + (1.6 / 0.6) * 0.5), 9);
  });
});

describe('revisão: o recuo dos status sem o dano extra (danoEscala null)', () => {
  const recuo = (modelo: number, jn: number) => {
    const corpos = doisCorpos(), e = novoEstadoArcade(2);
    const r = regrasArcade({ danoEscala: null, corpos: CORPOS, ...(modelo ? { statusModelo: modelo } : {}) });
    e.golpes.antes[0] = { x: 0, y: 0, z: 0 };
    e.golpes.antes[1] = { x: 0.1, y: 0, z: 0 };
    corpos[0]!.v = { x: -0.2, y: 0.05, z: 0.1 };
    corpos[1]!.v = { x: 0.4, y: -0.02, z: -0.1 }; // Δv horizontal do passo: (0,3; −0,1)
    aplicarDano(corpos, r, e, PAR, [jn], 0, DT);
    return { c0: corpos[0]!.v, c1: corpos[1]!.v, r };
  };
  it('modelo 2: o Δv horizontal de quem apanha sai × coiceStatus; ρ = 1 não mexe; a vertical fica', () => {
    const { c0, c1, r } = recuo(2, 0.01);
    const f = coiceStatus(r, 1.6, 0.6);
    expect(f).toBeCloseTo(1.4545, 4);
    expect(c1.x).toBeCloseTo(0.1 + f * 0.3, 12);
    expect(c1.z).toBeCloseTo(-f * 0.1, 12);
    expect(c1.y).toBe(-0.02);
    expect(c0).toEqual({ x: -0.2, y: 0.05, z: 0.1 }); // ATK 1 contra DEF 1: ρ = 1
  });
  it('modelo 0 (ou sem impulso): nada muda', () => {
    for (const [m, jn] of [[0, 0.01], [2, 0]] as const) {
      const { c0, c1 } = recuo(m, jn);
      expect(c0).toEqual({ x: -0.2, y: 0.05, z: 0.1 });
      expect(c1).toEqual({ x: 0.4, y: -0.02, z: -0.1 });
    }
  });
});
