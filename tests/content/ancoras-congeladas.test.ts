// claude---(fonte-unica) A6 da revisão total: as âncoras congeladas de data/arcade.ts (medianaAtk, escalaAtk, ..., escalaSta, de 46 beys em 04-10-2026)
// têm de continuar valendo para o elenco de HOJE; senão o modelo 0 de atributos quebra em silêncio (o merge da calibração das pontas, ar 4,5 → 1,
// levou a vida de ~33 s para ~120 s: os 46 beys passaram do teto de vida e o STA do modelo 0 dava o mesmo 1,600 para todos).
// Estes testes falham quando a física muda o bruto de um atributo. Dados com o tuning PADRÃO, só `modelo` 0 (SEM staRelativa: ligá-la escondia o bug).
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { atributosDoBey, brutos, brutosAtributos, compilarParamsAtributos } from '../../src/content/atributos-arcade.ts';
import { ancoraDe, quantil } from '../../src/content/atributos-ancoras.ts'; // claude---(opcoes-j) quantil

const padrao = await carregarDadosNode();
const dados = { ...padrao, tuning: { ...padrao.tuning, 'arcade.atributos.modelo': 0 } };
const k = compilarParamsAtributos(dados)!;
const ids = [...dados.beys.keys()].sort();
const specs = ids.map((id) => compilarBey(id, dados));

/** tolerância: a mediana de hoje cai a meio desvio robusto (escala congelada) da congelada; documentada, não afrouxada */
const MEIA_ESCALA = 0.5;

describe('âncoras congeladas de data/arcade.ts x o elenco de hoje (modelo 0)', () => {
  it('ATK e DEF brutos: a mediana de hoje está a ≤ 0,5·escala da congelada', () => {
    for (const campo of ['atk', 'def'] as const) {
      const hoje = ancoraDe(specs.map((s) => brutosAtributos(s, k)[campo])), c = k.ancora[campo];
      expect(
        Math.abs(hoje.mediana - c.mediana), `${campo}: hoje ${hoje.mediana.toFixed(4)} x congelada ${c.mediana}`
      ).toBeLessThanOrEqual(MEIA_ESCALA * c.escala);
    }
  });
  it('vida (STA bruto): ou a mediana de hoje bate a congelada, ou o modelo 0 usa a vida relativa ao elenco (vidaElenco)', () => {
    const hoje = ancoraDe(specs.map((s) => brutos(s).vida)), c = k.ancora.sta;
    const bate = Math.abs(hoje.mediana - c.mediana) <= MEIA_ESCALA * c.escala;
    expect(
      bate || k.vidaElenco !== null, `vida de hoje ${hoje.mediana.toFixed(2)} s x congelada ${c.mediana} s, vidaElenco ${k.vidaElenco ? 'ligada' : 'null'}`
    ).toBe(true);
    if (k.vidaElenco) expect(k.vidaElenco.mediana).toBeCloseTo(hoje.mediana, 9);
  });
  it('o STA do modelo 0 se espalha: a mediana cai na âncora congelada e os 46 não ficam todos no teto', () => {
    const sta = ids.map((id, i) => atributosDoBey(specs[i]!, dados.beys.get(id)!.tipo, k).sta);
    expect(new Set(sta.map((x) => x.toFixed(6))).size).toBeGreaterThan(20);
    expect(sta.filter((x) => x >= k.teto).length).toBeLessThan(ids.length / 2);
    const bruto = ancoraDe(specs.map((s) => brutosAtributos(s, k).sta));
    expect(Math.abs(bruto.mediana - k.ancora.sta.mediana)).toBeLessThanOrEqual(MEIA_ESCALA * k.ancora.sta.escala);
  });
  // claude---(opcoes-j) vieram de atributos-tipo.test.ts (saiu com a fórmula por tipo): não dependiam dela
  it('a fórmula do modelo 0 segue com a faixa de 0,60 a 1,60', () => {
    expect([k.piso, k.teto]).toEqual([0.6, 1.6]);
  });
  it('âncoras: ancoraDe recalcula (mediana, IQR/1,349), o congelado não', () => {
    expect(quantil([1, 2, 3, 4], 0.5)).toBe(2.5);
    expect(ancoraDe([1, 2, 3, 4, 5]).escala).toBeCloseTo(2 / 1.349, 12);
    expect(ancoraDe([3, 3, 3, 3, 9]).escala).toBeGreaterThanOrEqual(0);
    expect(ancoraDe([1, 2, 3, 1000]).mediana).not.toBe(ancoraDe([1, 2, 3]).mediana);
  });
});
