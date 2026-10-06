// claude---(calibrar-pontas)
// Quique especulativo bey × bey pela aproximação dos centros (fisica.choqueQuiqueGeometrico, revisão total F1).
import { describe, it, expect } from 'vitest';
import { aproximacaoDaFolga } from '../../src/sim/preparar.ts';
import type { ContatoImpulso } from '../../src/sim/impulsos.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { specTeste } from './apoio.ts';

function par(geometrico: boolean, chao = false): ContatoImpulso {
  const spec = { ...specTeste({}), ...(geometrico ? { quiqueGeometrico: true as const } : {}) };
  const a = criarCorpo(spec), b = criarCorpo(spec);
  a.v = { x: -0.15, y: 0, z: 0 }; b.v = { x: 0.15, y: 0, z: 0 };
  return { a, b: chao ? null : b, ponto: { x: 0, y: 0, z: 0 }, normal: { x: 1, y: 0, z: 0 }, profundidade: -0.003, atrito: 0.3, restituicao: 0.5, raioGiro: 0 };
}

describe('quique especulativo pela folga (fisica.choqueQuiqueGeometrico)', () => {
  it('sem a opção: a velocidade do ponto material (como antes, bit a bit)', () => {
    expect(aproximacaoDaFolga(par(false), { x: 1, y: 0, z: 0 }, -7.6)).toBe(-7.6);
  });

  it('com a opção: a dos centros na normal (−0,3 m/s), não a do ponto girando (−7,6)', () => {
    expect(aproximacaoDaFolga(par(true), { x: 1, y: 0, z: 0 }, -7.6)).toBeCloseTo(-0.3, 12);
  });

  it('contato com o chão: sempre a do ponto', () => {
    expect(aproximacaoDaFolga(par(true, true), { x: 1, y: 0, z: 0 }, -7.6)).toBe(-7.6);
  });

  it('desligada por padrão no spec compilado; com o toggle, ligada', async () => {
    const dados = await carregarDadosNode();
    expect(compilarBey('storm-pegasus-105rf', dados).quiqueGeometrico).toBeUndefined();
    expect(compilarBey('storm-pegasus-105rf', { ...dados, tuning: { ...dados.tuning, 'fisica.choqueQuiqueGeometrico': 1 } }).quiqueGeometrico).toBe(true);
  });
});
