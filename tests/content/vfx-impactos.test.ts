// claude---(vfx)
// data/vfx/impactos.ts: carrega pelo mesmo caminho dos outros dados (rota + zod), sem erro, com fonte 'design'
// e limiares que crescem; o esquema recusa limiar fora de ordem e campo desconhecido.
import { describe, it, expect } from 'vitest';
import { validarModulos } from '../../src/content/carregar.ts';
import { esquemaVfxImpactos } from '../../src/content/esquemas.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { classificar, limiaresDe } from '../../src/tools/visao/vfx/niveis.ts';

const dados = await carregarDadosNode();

describe('data/vfx/impactos.ts', () => {
  it('carrega sem erro e vira limiares crescentes', () => {
    expect(dados.erros.filter((e) => e.includes('vfx'))).toEqual([]);
    expect(dados.vfx).not.toBeNull();
    const l = limiaresDe(dados.vfx!);
    for (const t of [l.impulsoBeyBey, l.forcaEstadio]) {
      expect(t.leve).toBeLessThan(t.medio);
      expect(t.medio).toBeLessThan(t.forte);
      expect(t.forte).toBeLessThan(t.fortissimo);
    }
    expect(dados.vfx!.fonte.tipo).toBe('design');
  });
  it('os níveis saem dos percentis medidos: cada limiar é o menor valor do seu nível', () => {
    const l = limiaresDe(dados.vfx!).impulsoBeyBey;
    expect([0, l.leve, l.medio, l.forte, l.fortissimo].map((x) => classificar(x, l))).toEqual([0, 1, 2, 3, 4]);
  });
  it('o esquema recusa limiar fora de ordem, não positivo e campo desconhecido', () => {
    const ok = dados.vfx!;
    const com = (x: object) => esquemaVfxImpactos.safeParse({ ...ok, ...x }).success;
    expect(com({})).toBe(true);
    expect(com({ impulsoBeyBey: { leve: 2, medio: 1, forte: 3, fortissimo: 4 } })).toBe(false);
    expect(com({ forcaEstadio: { leve: 0, medio: 1, forte: 2, fortissimo: 3 } })).toBe(false);
    expect(com({ extra: 1 })).toBe(false);
  });
  it('um arquivo vfx fora do lugar é erro, como qualquer dado', () => {
    const d = validarModulos({ 'data/vfx/outro.ts': { default: {} } });
    expect(d.erros.join('\n')).toContain('arquivo fora do lugar');
  });
});
