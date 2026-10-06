// claude---(metal-d) Os 5 beys Poison da trilha metal-d: existem e compilam, e a Oficina os recusa ("Poison não mistura"), como ao resto da roda Poison.
import { beforeAll, describe, expect, it } from 'vitest';
import type { Dados } from '../../src/content/carregar.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { montarCombo } from '../../src/content/oficina-combo.ts';
import { motivoCurto } from '../../src/content/oficina-pecas.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { POISON_D } from '../ids-metal-d.ts';

let dados: Dados;
beforeAll(async () => {
  dados = await carregarDadosNode();
  expect(dados.erros).toEqual([]);
});

describe('metal-d: os Poison de fábrica', () => {
  it('são 5, compilam e a Oficina recusa o combo deles pelo cubo fechado da roda Poison', () => {
    expect(POISON_D).toHaveLength(5);
    for (const id of POISON_D) {
      const bey = dados.beys.get(id)!;
      expect(bey.pecas.metalWheel, id).toBe('poison');
      expect(compilarBey(id, dados).massa, id).toBeGreaterThan(0);
      const r = montarCombo(dados, bey.pecas);
      expect(r.ok, id).toBe(false);
      if (r.ok) continue;
      expect(r.erros.join(' '), id).toMatch(/a roda 'poison' tem o cubo fechado/);
      expect(motivoCurto(dados, r.erros[0]!), id).toMatch(/não mistura/);
    }
  });
});
