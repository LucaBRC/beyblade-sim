// claude---(calibrar-paralelo)
import { describe, it, expect } from 'vitest';
import { criarPool, criarSerial } from '../../src/tools/calibrar/pool.ts';
import { lerOpcoes } from '../../src/tools/calibrar/opcoes.ts';
import { secaoAurea, secaoAureaAsync } from '../../src/tools/calibrar/busca.ts';

interface T { n: number; ms: number; falha?: boolean }
const ECO = new URL('./pool-eco.worker.ts', import.meta.url);

describe('calibração paralela: pool', () => {
  it('devolve os resultados na ordem das tarefas, mesmo quando as últimas terminam primeiro', async () => {
    const pool = criarPool<T, number>(ECO, 3);
    try {
      const ts = Array.from({ length: 8 }, (_, n) => ({ n, ms: (8 - n) * 15 }));
      expect(await pool.executar(ts)).toEqual(ts.map((t) => t.n * 2));
    } finally { await pool.fechar(); }
  });

  it('chamadas simultâneas dividem a fila e cada uma recebe as suas, em ordem', async () => {
    const pool = criarPool<T, number>(ECO, 2);
    try {
      const lote = (base: number) => Array.from({ length: 5 }, (_, i) => ({ n: base + i, ms: (5 - i) * 5 }));
      const [a, b] = await Promise.all([pool.executar(lote(0)), pool.executar(lote(100))]);
      expect(a).toEqual([0, 2, 4, 6, 8]);
      expect(b).toEqual([200, 202, 204, 206, 208]);
      expect(await pool.executar([])).toEqual([]);
    } finally { await pool.fechar(); }
  });

  it('erro de uma tarefa rejeita a chamada e as seguintes', async () => {
    const pool = criarPool<T, number>(ECO, 2);
    try {
      await expect(pool.executar([{ n: 1, ms: 0 }, { n: 2, ms: 0, falha: true }])).rejects.toThrow('falhou 2');
      await expect(pool.executar([{ n: 3, ms: 0 }])).rejects.toThrow('falhou 2');
    } finally { await pool.fechar(); }
  });

  // claude---(pool-corrida) a falha chega depois da tarefa boa: era o caso que pendurava a chamada
  it('erro que chega depois das outras respostas também rejeita', async () => {
    const pool = criarPool<T, number>(ECO, 2);
    try {
      await expect(pool.executar([{ n: 1, ms: 0 }, { n: 2, ms: 80, falha: true }])).rejects.toThrow('falhou 2');
    } finally { await pool.fechar(); }
  }, 10_000);

  it('o executor serial dá o mesmo que o pool', async () => {
    const serial = criarSerial<T, number>((t) => t.n * 2);
    expect(await serial.executar([{ n: 4, ms: 0 }, { n: 5, ms: 0 }])).toEqual([8, 10]);
  });
});

describe('calibração paralela: busca assíncrona e opções', () => {
  it('seção áurea assíncrona = a serial (mesmo ponto, perda e contagem; linear, log e com início)', async () => {
    const casos: [(x: number) => number, number, number, number, number?][] = [
      [(x) => (x - 0.3) ** 2, 0, 1, 12],
      [(x) => Math.log(x / 3e-7) ** 2, 1e-8, 1e-6, 12],
      [(x) => (Math.abs(x - 0.7) < 0.2 ? 0 : 1), 0, 1, 6, 0.5],
      [(x) => Math.log(x / 3e-7) ** 2, 1e-8, 1e-6, 4, 2e-8],
    ];
    for (const [f, a, b, it, ini] of casos) {
      const serial = secaoAurea(f, a, b, it, ini);
      // atraso invertido: o 2º ponto responde antes do 1º, e o resultado tem que ser o mesmo
      let n = 0;
      const assinc = await secaoAureaAsync((x) => new Promise<number>((r) => setTimeout(() => r(f(x)), (3 - (n++ % 3)) * 3)), a, b, it, ini);
      expect(assinc).toEqual(serial);
    }
  });

  it('opções: padrão de workers, --workers, --rapido exige --saida', () => {
    expect(lerOpcoes([]).workers).toBeGreaterThanOrEqual(1);
    expect(lerOpcoes(['--workers', '0']).workers).toBe(0);
    expect(lerOpcoes(['--workers', '3']).chaves).toBeNull();
    expect(() => lerOpcoes(['--rapido'])).toThrow('--saida');
    expect(lerOpcoes(['--rapido', '--saida', 'x.ts'])).toMatchObject({ rapido: true, iteracoes: 2, tetoSegundos: 30, chaves: ['fisica.arFormato'] });
    expect(() => lerOpcoes(['--workers', 'abc'])).toThrow('inválido');
  });
});
