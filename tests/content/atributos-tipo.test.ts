// claude---(atributos-tipo) fórmula por tipo (base do tipo + amplitude·tanh((bruto − mediana)/escala), faixa 0,70–1,50) atrás do toggle
// `arcade.atributos.formulaTipo`; com 0 (padrão) vale a fórmula de hoje (testada em atributos-arcade.test.ts).
import { describe, expect, it } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { atributosDoBey, brutos, compilarParamsAtributos } from '../../src/content/atributos-arcade.ts';
import { ancoraDe, quantil } from '../../src/content/atributos-ancoras.ts';
import { tanh } from '../../src/core/tanh.ts';

// claude---(testes-padroes) padrão do dono 04-10-2026: o Atributos v3 (notas 0–10) é o padrão; este teste confere a escala antiga de 0–2, então fixa o modelo 0
const padrao = await carregarDadosNode();
const dados = { ...padrao, tuning: { ...padrao.tuning, 'arcade.atributos.modelo': 0 } };
const ligado = { ...dados, tuning: { ...dados.tuning, 'arcade.atributos.formulaTipo': 1 } };
const k0 = compilarParamsAtributos(dados)!, k = compilarParamsAtributos(ligado)!;
const ids = [...dados.beys.keys()];
const tab = (d: typeof dados, kk: typeof k) => ids.map((id) => ({ id, tipo: dados.beys.get(id)!.tipo, a: atributosDoBey(compilarBey(id, d), dados.beys.get(id)!.tipo, kk) }));
const elenco = tab(ligado, k);
const PROPRIO = { ataque: 'atk', defesa: 'def', stamina: 'sta' } as const;

describe('atributos por tipo (formulaTipo)', () => {
  it('o toggle vem desligado e a fórmula de hoje segue com a faixa de 0,60 a 1,60', () => {
    expect(k0.formulaTipo).toBe(false);
    expect([k0.piso, k0.teto]).toEqual([0.6, 1.6]);
    expect(k.formulaTipo).toBe(true);
    expect([k.piso, k.teto, k.amplitude]).toEqual([0.7, 1.5, 0.2]);
  });

  it('as bases por tipo são as do dono', () => {
    expect(k.base).toEqual({ ataque: { atk: 1.3, def: 0.95, sta: 0.9 }, defesa: { atk: 0.9, def: 1.3, sta: 0.95 }, stamina: { atk: 0.95, def: 0.9, sta: 1.3 }, equilibrio: { atk: 1.05, def: 1.05, sta: 1.05 } });
  });

  it('todo bey fica em [0,70; 1,50] e o elenco se espalha em cada atributo', () => {
    for (const at of ['atk', 'def', 'sta'] as const) {
      const xs = elenco.map((e) => e.a[at]);
      expect(Math.min(...xs)).toBeGreaterThanOrEqual(0.7);
      expect(Math.max(...xs)).toBeLessThanOrEqual(1.5);
      expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(0.4);
    }
  });

  it('os 4 de referência têm o atributo do próprio tipo como o maior (o equilíbrio fica a ±0,2 da base, sem destaque)', () => {
    for (const [id, tipo] of [['storm-pegasus-105rf', 'ataque'], ['rock-leone-145wb', 'defesa'], ['flame-libra-t125es', 'stamina']] as const) {
      const a = elenco.find((e) => e.id === id)!.a, p = PROPRIO[tipo];
      for (const outro of ['atk', 'def', 'sta'] as const) if (outro !== p) expect(a[p], `${id}: ${p} > ${outro}`).toBeGreaterThan(a[outro]);
    }
    const w = elenco.find((e) => e.id === 'dark-wolf-df145fs')!;
    expect(w.tipo).toBe('equilibrio');
    for (const at of ['atk', 'def', 'sta'] as const) expect(Math.abs(w.a[at] - 1.05)).toBeLessThanOrEqual(0.2 + 1e-12);
  });

  // claude---(fonte-unica) premissa nova, decisão do dono 06-10-2026 (A6 da revisão): no modelo 0 o STA é relativo ao elenco (vidaElenco: mediana e
  // escala da vida de HOJE), então um bey a mais o move um pouco; ATK e DEF seguem nas âncoras congeladas e não mudam. A conta do limite: com a
  // fórmula por tipo, sta = base + amplitude·tanh(z) e z = (vida − M)/E (M e E: mediana e escala da vida do elenco). tanh tem inclinação ≤ 1, então
  // |ΔSTA| ≤ amplitude·|Δz| e |Δz| ≤ (|ΔM| + |z|·|ΔE|)/E', com M, E → M', E' ao acrescentar o bey. Hoje M 120,18 → 119,53 e E 44,23 → 43,48.
  it('acrescentar um bey falso ao catálogo não muda ATK e DEF dos outros (âncoras congeladas); o STA, relativo ao elenco, muda pouco', () => {
    const falso = { ...dados.beys.get('storm-pegasus-105rf')!, id: 'bey-falso', nome: 'Bey Falso', tipo: 'defesa' as const };
    const d2 = { ...ligado, beys: new Map([...ligado.beys, ['bey-falso', falso]]) };
    const k2 = compilarParamsAtributos(d2)!;
    const { vidaElenco: v1, ...resto1 } = k, { vidaElenco: v2, ...resto2 } = k2;
    expect(resto2).toEqual(resto1); // só a vida do elenco muda
    const dM = Math.abs(v2!.mediana - v1!.mediana), dE = Math.abs(v2!.escala - v1!.escala);
    const zMax = Math.max(...ids.map((id) => Math.abs((brutos(compilarBey(id, ligado)).vida - v1!.mediana) / v1!.escala)));
    const limite = k.amplitude * (dM + zMax * dE) / v2!.escala;
    expect(dM + dE).toBeGreaterThan(0); expect(dM).toBeLessThan(2); /* claude---(juntar-6) dM + dE: com as v2 gêmeas da leva 8b a mediana pode ficar igual (os dois valores centrais são o mesmo bey em duas versões, e um 67º bey não a move); a escala (IQR) ainda se move */ expect(limite).toBeLessThan(0.02); // a conta não é folgada: ~0,01 de uma faixa de 0,8
    for (const e of elenco) {
      const a2 = atributosDoBey(compilarBey(e.id, d2), e.tipo, k2);
      expect(a2.atk).toBe(e.a.atk);
      expect(a2.def).toBe(e.a.def);
      expect(Math.abs(a2.sta - e.a.sta), `${e.id}: ΔSTA`).toBeLessThanOrEqual(limite + 1e-12);
    }
  });

  it('âncoras: ancoraDe recalcula (mediana, IQR/1,349), o congelado não', () => {
    expect(quantil([1, 2, 3, 4], 0.5)).toBe(2.5);
    expect(ancoraDe([1, 2, 3, 4, 5]).escala).toBeCloseTo(2 / 1.349, 12);
    expect(ancoraDe([3, 3, 3, 3, 9]).escala).toBeGreaterThanOrEqual(0);
    expect(ancoraDe([1, 2, 3, 1000]).mediana).not.toBe(ancoraDe([1, 2, 3]).mediana);
  });

  it('a tanh determinística confere com a do Math e satura em ±1', () => {
    for (const x of [-8, -3, -1, -0.2, 0, 0.5, 1, 2.5, 6, 8.9]) expect(tanh(x)).toBeCloseTo(Math.tanh(x), 10);
    expect([tanh(9), tanh(50), tanh(-9), tanh(-50)]).toEqual([1, 1, -1, -1]);
  });
});
