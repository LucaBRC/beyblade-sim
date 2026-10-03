// claude---(fd-hud)
// O HUD mostra a ponta que toca o chão nos beys cuja ponta troca pelo giro (F:D), e nada nos outros.
import { describe, it, expect } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { linhaDaPonta } from '../../src/tools/visao/hud.ts';

const dados = await carregarDadosNode();

describe('HUD: ponta que troca pelo giro', () => {
  it('Big Bang: plana no giro alto, BORRACHA abaixo do limiar; Storm Pegasus não mostra nada', () => {
    const c = criarCorpo(compilarBey('big-bang-pegasis-f-d', dados));
    const limiar = c.spec.ponta.troca!.abaixoDe;
    c.L = { x: 0, y: c.spec.I3 * (limiar + 50), z: 0 };
    expect(linhaDaPonta(c)).toMatch(/ponta plana \(troca abaixo de \d+ rpm\)/);
    c.L = { x: 0, y: c.spec.I3 * (limiar - 50), z: 0 };
    expect(linhaDaPonta(c)).toBe('  · ponta BORRACHA');
    expect(linhaDaPonta(criarCorpo(compilarBey('storm-pegasus-105rf', dados)))).toBe('');
  });
});
