// claude---(atributos-v4) a grade offline do β_I (docs/medidas/b-final/REGRA-BETA.md): o g recalculado das entradas cruas e a ordem da escolha
import { describe, it, expect } from 'vitest';
import { celula, grade, ordemDaEscolha, type Celula, type EntradaG } from '../../src/tools/diag/triangulo/grade-beta.ts';
import { gDoTick } from '../../src/tools/diag/choque-v4/abertura-tombo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';

const c = (beta: number, kD: number, efeito: number, passa = true): Celula => ({ beta, kD, fracCru: passa ? 0 : 1, efeito, passa });

describe('a grade do β_I', () => {
  it('o g das entradas é o mesmo do gDoTick (o do equilibrar): |L| 3 × 1, DEF 0,8 × 1,2 dá o cru 1,76 > 1,5', async () => {
    const d = await carregarDadosNode();
    const r = { ...compilarArcade({ ...d, tuning: { ...d.tuning, 'arcade.atributos.modelo': 2 } }).regras, corpos: [{ atk: 1, def: 0.8, sta: 1 },
      { atk: 1, def: 1.2, sta: 1 }] };
    const e: EntradaG = { La: 3, Lb: 1, Da: 0.8, Db: 1.2 };
    expect(gDoTick(r, [{ x: 0, y: 3, z: 0 }, { x: 0, y: 1, z: 0 }], []).noTeto).toBe(true);
    const k = celula([e], 2, 0.5);
    expect(k.fracCru).toBe(1); expect(k.passa).toBe(false);
    // efeito: |ln 1,5| (o 0, preso) + |ln(0,4 × 0,9)| (o 1), ÷ 2
    expect(k.efeito).toBeCloseTo((Math.log(1.5) + Math.abs(Math.log(0.36))) / 2, 12);
  });
  it('β_I 0 e kD 0: g = 1 em todos, efeito 0, passa', () => {
    expect(celula([{ La: 3, Lb: 1, Da: 0.8, Db: 1.2 }], 0, 0)).toEqual({ beta: 0, kD: 0, fracCru: 0, efeito: 0, passa: true });
  });
  it('a grade tem as 8 combinações da regra', () => {
    expect(grade([]).map((x) => [x.beta, x.kD])).toEqual([[2, 0.5], [2, 0], [1.5, 0.5], [1.5, 0], [1, 0.5], [1, 0], [0.5, 0.5], [0.5, 0]]);
  });
});

describe('a ordem da escolha', () => {
  it('só as que passam; a de maior efeito primeiro', () => {
    expect(ordemDaEscolha([c(2, 0.5, 0.3, false), c(1, 0, 0.1), c(1.5, 0, 0.2)]).map((x) => x.beta)).toEqual([1.5, 1]);
  });
  it('empate dentro de 10% relativo → o kD 0,5; depois o maior β_I', () => {
    expect(ordemDaEscolha([c(1, 0, 0.2), c(0.5, 0.5, 0.185)])[0]).toMatchObject({ beta: 0.5, kD: 0.5 });
    expect(ordemDaEscolha([c(1, 0, 0.2), c(1.5, 0, 0.19)])[0]).toMatchObject({ beta: 1.5 });
    expect(ordemDaEscolha([c(1, 0, 0.2), c(0.5, 0.5, 0.17)])[0]).toMatchObject({ beta: 1, kD: 0 }); // 15% abaixo: fora do empate
  });
  it('nenhuma passa: vazia (β_I 0,5 com kD 0, ao dono)', () => expect(ordemDaEscolha([c(2, 0.5, 0.3, false)])).toEqual([]));
});
