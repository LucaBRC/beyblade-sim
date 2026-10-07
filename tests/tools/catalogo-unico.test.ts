// claude---(desempenho-boot)
// O catálogo sai uma vez por objeto Dados: o Painel, o CanalAjustes e o CanalArcade dividem o cálculo de ~3 s do boot.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Dados } from '../../src/content/carregar.ts';

const chamadas: Dados[] = [];
vi.mock('../../src/content/parametros.ts', async (original) => ({
  ...(await original<object>()), listarParametros: (d: Dados) => { chamadas.push(d); return [{ chave: `k${chamadas.length}` }]; },
}));
const { catalogoDe } = await import('../../src/tools/visao/catalogo-unico.ts');

describe('catalogoDe', () => {
  beforeEach(() => { chamadas.length = 0; });

  it('o mesmo Dados calcula uma vez e devolve o mesmo catálogo', () => {
    const d = {} as Dados;
    const a = catalogoDe(d), b = catalogoDe(d), c = catalogoDe(d);
    expect(chamadas).toEqual([d]);
    expect(b).toBe(a);
    expect(c).toBe(a);
  });

  it('outro objeto Dados (o do painel depois de aplicar, ou uma cópia com tuning novo) calcula de novo', () => {
    const d = {} as Dados, outro = { ...d } as Dados;
    const a = catalogoDe(d), b = catalogoDe(outro);
    expect(chamadas.length).toBe(2);
    expect(b).not.toBe(a);
    expect(catalogoDe(outro)).toBe(b);
  });
});
