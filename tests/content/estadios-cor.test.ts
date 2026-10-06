// claude---(estadios-cor)
// Todo estádio de grade (data/estadios) tem paleta (piso, parede, topo) e fonte: nenhum cai no degradê por altura. Só visual.
import { describe, expect, it } from 'vitest';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { PALETAS_ESTADIO, coresDoEstadio } from '../../src/tools/visao/cores-estadio.ts';

const dados = await carregarDadosNode();

describe('paleta de todos os estádios de grade', () => {
  it('cada id de dados.estadios tem paleta com as 3 zonas e a fonte', () => {
    const ids = [...dados.estadios.keys()];
    expect(ids.length).toBeGreaterThan(20);
    for (const id of ids) {
      const p = PALETAS_ESTADIO[id];
      expect(p, id).toBeDefined();
      for (const c of [p!.piso, p!.parede, p!.topo]) {
        expect(c, id).toBeGreaterThan(0);
        expect(c, id).toBeLessThanOrEqual(0xffffff);
      }
      expect(p!.fonte.length, id).toBeGreaterThan(30);
      expect(coresDoEstadio(id, compilarEstadio(id, dados)), id).toBeDefined();
    }
  });

  it('não sobra paleta para estádio que não existe', () => {
    for (const id of Object.keys(PALETAS_ESTADIO)) expect(dados.estadios.has(id), id).toBe(true);
    expect(coresDoEstadio('nao-existe', compilarEstadio('bb10', dados))).toBeUndefined();
  });
});
