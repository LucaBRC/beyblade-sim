// claude---(slot-teste)
// A decisão da trava de slot (src/tools/fila/slot.ts), pura: quantos slots cada comando pega, quanta RAM livre pede, quando o teto de espera vence e
// quando um cadeado sem dono.json (o dono -1) fica velho demais. Nenhum teste aqui toca os cadeados reais.
import { describe, expect, it } from 'vitest';
import { orfaoVelho, IDADE_MAX_ORFAO_MS } from '../../src/tools/fila/fila.ts';
import {
  RAM_MIN_MB, TETO_PADRAO_MIN, caminhosDosSlots, pegaMedicao, ramBasta, ramMinimaMB, slotsDoModo, tetoVencido,
} from '../../src/tools/fila/slot.ts';

describe('slots por comando', () => {
  it('o --rapido e o testar pegam 1 slot, e não o cadeado da medição', () => {
    for (const m of ['rapido', 'testar'] as const) {
      expect(slotsDoModo(m), m).toBe(1);
      expect(pegaMedicao(m), m).toBe(false);
    }
  });

  it('o portão normal, o --tudo e o app:pacote pegam os 2 slots e o cadeado da medição (a pausa geral automática)', () => {
    for (const m of ['normal', 'tudo', 'pacote'] as const) {
      expect(slotsDoModo(m), m).toBe(2);
      expect(pegaMedicao(m), m).toBe(true);
    }
  });
});

describe('RAM livre mínima', () => {
  it('3000 MB para 1 slot e 6000 MB para os 2', () => {
    expect(RAM_MIN_MB).toEqual({ 1: 3000, 2: 6000 });
    expect(ramMinimaMB(1)).toBe(3000);
    expect(ramMinimaMB(2)).toBe(6000);
  });

  it('basta no limite exato e não basta um MB abaixo', () => {
    expect(ramBasta(3000, 1)).toBe(true);
    expect(ramBasta(2999, 1)).toBe(false);
    expect(ramBasta(6000, 2)).toBe(true);
    expect(ramBasta(5999.9, 2)).toBe(false);
    expect(ramBasta(4500, 1)).toBe(true);
    expect(ramBasta(4500, 2)).toBe(false); // sobra para um, falta para os dois
  });

  it('um valor que não é número (os.freemem quebrado) não basta: espera em vez de rodar às cegas', () => {
    expect(ramBasta(Number.NaN, 1)).toBe(false);
    expect(ramBasta(-1, 1)).toBe(false);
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
  });
});
