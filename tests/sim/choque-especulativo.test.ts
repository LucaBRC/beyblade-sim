// claude---(choque-especulativo)
// Revisão total F1: com fisica.choqueSemQuiqueEspeculativo, o ponto bey × bey ainda separado não quica (alvo = profundidade/dt,
// só fecha a folga); o quique de Newton fica para quando penetra. Desligada (padrão), o atalho de hoje e o spec sem o campo.
import { describe, it, expect } from 'vitest';
import { v, add, UP } from '../../src/core/vec3.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { DT } from '../../src/sim/mundo.ts';
import type { ContatoImpulso } from '../../src/sim/impulsos.ts';
import { preparar } from '../../src/sim/preparar.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada } from '../../src/tools/bancada/duelo.ts';
import { specTeste } from './apoio.ts';

function descendo(): Corpo {
  const c = criarCorpo(specTeste());
  c.p = v(0, c.spec.l, 0);
  c.v = v(0, -1, 0);
  c.ativo = true;
  return c;
}

const ponto = (c: Corpo, prof: number, extra: Partial<ContatoImpulso> = {}): ContatoImpulso => ({
  a: c, b: null, ponto: add(c.p, v(0, -c.spec.l, 0)), normal: UP, profundidade: prof, atrito: 0, restituicao: 0.5,
  raioGiro: 0, correcaoNaPosicao: true, ...extra,
});

describe('choque sem quique especulativo', () => {
  it('separado: com a opção, só fecha a folga; sem ela, o quique e·v já no especulativo', () => {
    expect(preparar(ponto(descendo(), -0.0004, { semQuique: true }), DT).alvo).toBe(-0.0004 / DT);
    expect(preparar(ponto(descendo(), -0.0004), DT).alvo).toBeCloseTo(0.5, 12);
  });

  it('penetrando: o quique de Newton vale nos dois casos', () => {
    expect(preparar(ponto(descendo(), 0.0001, { semQuique: true }), DT).alvo).toBeCloseTo(0.5, 12);
    expect(preparar(ponto(descendo(), 0.0001), DT).alvo).toBeCloseTo(0.5, 12);
  });

  it('o toggle chega ao spec só quando ligado', async () => {
    const dados = await carregarDadosNode();
    expect(criarBancada(dados).spec('storm-pegasus-105rf').semQuiqueEspeculativo).toBeUndefined();
    const ligado = criarBancada({ ...dados, tuning: { ...dados.tuning, 'fisica.choqueSemQuiqueEspeculativo': 1 } });
    expect(ligado.spec('storm-pegasus-105rf').semQuiqueEspeculativo).toBe(true);
  });
});
