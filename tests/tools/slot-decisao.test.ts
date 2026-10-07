// claude---(slot-teste)
// A decisão da trava de slot (src/tools/fila/slot.ts), pura: quantos slots cada comando pega, o piso de RAM livre (um só, o da carga do processo),
// quantos workers roda quem tem todos os slots, quando o teto de espera vence, quantos slots a máquina tem (BEY_SLOTS) e quando um cadeado sem
// dono.json (o dono -1) fica velho demais. Nenhum teste aqui toca os cadeados reais.
import { describe, expect, it } from 'vitest';
import { orfaoVelho, IDADE_MAX_ORFAO_MS } from '../../src/tools/fila/fila.ts';
import { menorRam } from '../../src/tools/fila/ram-min.ts';
import {
  RAM_MIN_MB, SLOTS_MAX, TETO_PADRAO_MIN, TOTAL_SLOTS, WORKERS_COM_TODOS, caminhosDosSlots, pegaMedicao, pegaTodos, ramBasta, slotsDoModo,
  tetoVencido, totalDeSlots, workersDoModo,
} from '../../src/tools/fila/slot.ts';

describe('slots por comando', () => {
  it('o --rapido e o testar pegam 1 slot, e não o cadeado da medição', () => {
    for (const m of ['rapido', 'testar'] as const) {
      expect(slotsDoModo(m), m).toBe(1);
      expect(pegaTodos(m), m).toBe(false);
      expect(pegaMedicao(m), m).toBe(false);
    }
  });

  it('o portão normal, o --tudo e o app:pacote pegam todos os slots e o cadeado da medição (a pausa geral automática)', () => {
    for (const m of ['normal', 'tudo', 'pacote'] as const) {
      expect(slotsDoModo(m), m).toBe(SLOTS_MAX);
      expect(pegaTodos(m), m).toBe(true);
      expect(pegaMedicao(m), m).toBe(true);
    }
  });

  it('quem pega todos pega sempre os SLOTS_MAX (3), qualquer que seja o BEY_SLOTS; o total só vale para o --rapido e o testar', () => {
    expect(SLOTS_MAX).toBe(3);
    expect(slotsDoModo('normal')).toBe(3);
    expect(slotsDoModo('pacote')).toBe(3);
    expect(slotsDoModo('rapido')).toBe(1);
  });
});

describe('quantos slots a máquina tem', () => {
  it('o padrão é 2 e o teto do override é 3', () => {
    expect(TOTAL_SLOTS).toBe(2);
    expect(SLOTS_MAX).toBe(3);
    expect(totalDeSlots(undefined)).toBe(2);
    expect(totalDeSlots('')).toBe(2); // variável definida e vazia é como ausente
  });

  it('BEY_SLOTS de 1 a 3 vale', () => {
    expect(totalDeSlots('1')).toBe(1);
    expect(totalDeSlots('2')).toBe(2);
    expect(totalDeSlots('3')).toBe(3);
  });

  it('valor fora de 1..3 ou que não é inteiro é erro, não padrão calado (um 4 digitado errado não pode virar 2 sem avisar)', () => {
    for (const v of ['0', '4', '-1', '2.5', 'dois', ' 3 x']) expect(() => totalDeSlots(v), v).toThrow(/BEY_SLOTS/);
  });
});

describe('RAM livre mínima', () => {
  it('é um piso só, 3000 MB, para quem pega 1 slot e para quem pega todos (a carga do processo, não o número de slots)', () => {
    expect(RAM_MIN_MB).toBe(3000);
  });

  it('basta no limite exato e não basta um MB abaixo', () => {
    expect(ramBasta(3000)).toBe(true);
    expect(ramBasta(2999)).toBe(false);
    expect(ramBasta(4500)).toBe(true);
  });

  it('um valor que não é número (os.freemem quebrado) não basta: espera em vez de rodar às cegas', () => {
    expect(ramBasta(Number.NaN)).toBe(false);
    expect(ramBasta(-1)).toBe(false);
  });
});

describe('workers de quem tem todos os slots', () => {
  it('o portão normal, o --tudo e o pacote rodam com 4 (a exclusividade os deixa seguros); o --rapido e o testar não têm número próprio (o padrão 2)', () => {
    expect(WORKERS_COM_TODOS).toBe(4);
    for (const m of ['normal', 'tudo', 'pacote'] as const) expect(workersDoModo(m), m).toBe(4);
    for (const m of ['rapido', 'testar'] as const) expect(workersDoModo(m), m).toBeNull();
  });
});

describe('a RAM livre mínima da rodada (o que o portão grava para calibrar o piso)', () => {
  it('é o menor valor amostrado, em MB inteiros; sem amostra, null', () => {
    expect(menorRam([5200, 3100.6, 4000])).toBe(3101);
    expect(menorRam([4000])).toBe(4000);
    expect(menorRam([])).toBeNull();
  });

  it('amostra que não é número é ignorada (não vira o mínimo)', () => {
    expect(menorRam([Number.NaN, 4000, Number.POSITIVE_INFINITY])).toBe(4000);
    expect(menorRam([Number.NaN])).toBeNull();
  });
});

describe('teto de espera', () => {
  it('o teto padrão é de 30 min', () => {
    expect(TETO_PADRAO_MIN).toBe(30);
  });

  it('vence quando o tempo esperado alcança o teto, e não antes', () => {
    expect(tetoVencido(0, 1_800_000)).toBe(false);
    expect(tetoVencido(1_799_999, 1_800_000)).toBe(false);
    expect(tetoVencido(1_800_000, 1_800_000)).toBe(true);
    expect(tetoVencido(2_000_000, 1_800_000)).toBe(true);
  });
});

describe('cadeado sem dono.json (o dono -1)', () => {
  it('é liberado só depois da idade máxima (2 h)', () => {
    expect(IDADE_MAX_ORFAO_MS).toBe(2 * 3_600_000);
    expect(orfaoVelho(60_000, IDADE_MAX_ORFAO_MS)).toBe(false);
    expect(orfaoVelho(IDADE_MAX_ORFAO_MS - 1, IDADE_MAX_ORFAO_MS)).toBe(false);
    expect(orfaoVelho(IDADE_MAX_ORFAO_MS, IDADE_MAX_ORFAO_MS)).toBe(true);
    expect(orfaoVelho(5 * 3_600_000, IDADE_MAX_ORFAO_MS)).toBe(true);
  });

  it('idade que não deu para ler não libera (na dúvida, o cadeado fica)', () => {
    expect(orfaoVelho(Number.NaN, IDADE_MAX_ORFAO_MS)).toBe(false);
  });
});

describe('onde ficam os cadeados', () => {
  it('.slot-teste-1 e .slot-teste-2 ao lado do .fila-medicao (a mesma raiz)', () => {
    expect(caminhosDosSlots('/x', 2).map((p) => p.replace(/\\/g, '/'))).toEqual(['/x/.slot-teste-1', '/x/.slot-teste-2']);
    expect(caminhosDosSlots('/x', 1)).toHaveLength(1);
    expect(caminhosDosSlots('/x', 3)).toHaveLength(3);
  });
});
