// claude---(desempenho-boot)
import { describe, expect, it } from 'vitest';
import { cederQuandoEstourar } from '../../src/tools/visao/ceder-vez.ts';

describe('cederQuandoEstourar', () => {
  it('só cede quando o trabalho desde a última cedência passou do orçamento', async () => {
    let t = 0, cedeu = 0;
    const ceder = cederQuandoEstourar(8, () => t, async () => { cedeu++; });
    t = 5; await ceder();
    expect(cedeu).toBe(0); // 5 ms < 8 ms
    t = 9; await ceder();
    expect(cedeu).toBe(1); // 9 ms ≥ 8 ms
  });

  it('depois de ceder o relógio recomeça do instante em que a vez voltou', async () => {
    let t = 0, cedeu = 0;
    const ceder = cederQuandoEstourar(8, () => t, async () => { cedeu++; t += 3; }); // esperar custa 3 ms
    t = 10; await ceder();
    expect(cedeu).toBe(1);
    t = 16; await ceder(); // 16 − 13 = 3 ms desde a cedência
    expect(cedeu).toBe(1);
    t = 22; await ceder(); // 22 − 13 = 9 ms
    expect(cedeu).toBe(2);
  });

  it('cada unidade pesada cede uma vez (um bey por tarefa), e as leves se juntam', async () => {
    let t = 0, cedeu = 0;
    const ceder = cederQuandoEstourar(8, () => t, async () => { cedeu++; });
    for (const custo of [30, 30, 30]) { t += custo; await ceder(); }
    expect(cedeu).toBe(3);
    cedeu = 0;
    for (let i = 0; i < 8; i++) { t += 1; await ceder(); }
    expect(cedeu).toBe(1); // oito unidades de 1 ms: cede ao completar 8 ms
  });

  it('a espera padrão devolve a vez de verdade (o timer roda)', async () => {
    const ceder = cederQuandoEstourar(0);
    await ceder();
  });
});
