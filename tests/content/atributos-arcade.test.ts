// claude---(arcade-regras) atributos ATK/DEF/STA das peças e o ajuste do dono por cima
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { atributosDoBey, compilarParamsAtributos } from '../../src/content/atributos-arcade.ts';
import { atributosEfetivos, arcadeDaRodada } from '../../src/content/atributos-rodada.ts';
import { exportarAjuste, importarAjuste, mesclarAjuste, validarAjuste } from '../../src/content/ajuste-atributos.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import type { TipoBey } from '../../src/content/tipos.ts';

// claude---(testes-padroes) padrão do dono 04-10-2026: o Atributos v3 (notas 0–10) é o padrão; este teste confere a escala antiga de 0–2, então fixa o modelo 0
const padrao = await carregarDadosNode();
// claude---(sta-relativa) e o STA relativo ao elenco: a vida absoluta depende da calibração do ar e das pontas (com o ar 1 da
// trilha calibrar-pontas todo STA ia ao teto); a ordem e o espalhamento que estes testes conferem não
const dados = { ...padrao, tuning: { ...padrao.tuning, 'arcade.atributos.modelo': 0, 'arcade.atributos.staRelativa': 1 } };
const k = compilarParamsAtributos(dados)!;
const elenco = [...dados.beys.values()].map((b) => ({ id: b.id, tipo: b.tipo, a: atributosDoBey(compilarBey(b.id, dados), b.tipo, k) }));
const media = (tipo: TipoBey, at: 'atk' | 'def' | 'sta'): number => {
  const xs = elenco.filter((e) => e.tipo === tipo).map((e) => e.a[at]);
  return xs.reduce((s, x) => s + x, 0) / xs.length;
};

describe('atributos do modo Arcade (atributos-arcade.ts)', () => {
  it('o elenco inteiro cabe na faixa legível e se espalha nela', () => {
    expect(k.piso).toBe(0.6);
    expect(k.teto).toBe(1.6);
    for (const at of ['atk', 'def', 'sta'] as const) {
      const xs = elenco.map((e) => e.a[at]);
      expect(Math.min(...xs)).toBeGreaterThanOrEqual(k.piso);
      expect(Math.max(...xs)).toBeLessThanOrEqual(k.teto);
      expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(0.6); // espalhado, não tudo em 1
    }
  });

  it('os tipos oficiais aparecem: ataque tem o maior ATK, defesa o maior DEF, stamina o maior STA (médias por tipo)', () => {
    for (const t of ['defesa', 'stamina', 'equilibrio'] as const) expect(media('ataque', 'atk')).toBeGreaterThan(media(t, 'atk'));
    for (const t of ['ataque', 'stamina', 'equilibrio'] as const) expect(media('defesa', 'def')).toBeGreaterThan(media(t, 'def'));
    for (const t of ['ataque', 'defesa', 'equilibrio'] as const) expect(media('stamina', 'sta')).toBeGreaterThan(media(t, 'sta'));
  });

  it('Storm Pegasus (ataque) contra Flame Libra (stamina): ATK do Pegasus ÷ DEF do Libra ≥ 2× o contrário', () => {
    const p = elenco.find((e) => e.id === 'storm-pegasus-105rf')!.a, l = elenco.find((e) => e.id === 'flame-libra-t125es')!.a;
    expect(p.atk / l.def).toBeGreaterThan(2 * (l.atk / p.def));
    expect(l.sta).toBeGreaterThan(p.sta);
  });

  it('função pura: o mesmo bey dá o mesmo número; o modo 4D conta (a ponta muda)', () => {
    expect(atributosEfetivos(dados, 'storm-pegasus-105rf')).toEqual(atributosEfetivos(dados, 'storm-pegasus-105rf'));
    const ld = atributosEfetivos(dados, 'l-drago-destroy-f-s'); // F:S, dois modos
    expect(ld.atk).toBeGreaterThan(0);
  });

  it('arcadeDaRodada põe os atributos no índice do corpo e não mexe no resto', () => {
    const base = compilarArcade(dados), r = arcadeDaRodada(dados, base, ['storm-pegasus-105rf', 'flame-libra-t125es']);
    expect(r.regras.corpos).toEqual([atributosEfetivos(dados, 'storm-pegasus-105rf'), atributosEfetivos(dados, 'flame-libra-t125es')]);
    expect({ ...r.regras, corpos: null }).toEqual(base.regras);
    expect(r.escalaAr).toBe(base.escalaAr);
  });
});

describe('ajuste do dono (ajuste-atributos.ts)', () => {
  const lim = { limiteMin: 0.3, limiteMax: 3 };
  const medido = { atk: 1.5, def: 0.6, sta: 1 };

  it('mult multiplica, valor troca, ausente fica o medido; tudo preso nos limites', () => {
    expect(mesclarAjuste(medido, undefined, lim)).toEqual(medido);
    expect(mesclarAjuste(medido, { atk: { mult: 2 }, def: { valor: 1.2 } }, lim)).toEqual({ atk: 3, def: 1.2, sta: 1 });
    expect(mesclarAjuste(medido, { atk: { mult: 10 }, def: { mult: 0.1 } }, lim)).toEqual({ atk: 3, def: 0.3, sta: 1 });
  });

  it('validar: aceita o bom, recusa forma errada, número não positivo, valor fora da faixa e bey que não existe', () => {
    const beys = new Set(['storm-pegasus-105rf']);
    expect(validarAjuste({ 'storm-pegasus-105rf': { atk: { mult: 1.2 } } }, lim, beys).erros).toEqual([]);
    expect(validarAjuste({ x: { atk: 2 } }, lim).ajuste).toBeNull();
    expect(validarAjuste({ x: { atk: { mult: 0 } } }, lim).ajuste).toBeNull();
    expect(validarAjuste({ x: { atk: { mult: 1, valor: 1 } } }, lim).ajuste).toBeNull();
    expect(validarAjuste({ x: { sta: { valor: 5 } } }, lim).erros).toEqual(['x.sta: valor 5 fora de [0.3, 3]']);
    expect(validarAjuste({ nada: {} }, lim, beys).erros).toEqual(['nada: bey não existe']);
  });

  it('exportar e importar: ida e volta; texto ruim vira erro, não exceção', () => {
    const a = { 'storm-pegasus-105rf': { atk: { mult: 1.2 } }, 'flame-libra-t125es': { def: { valor: 2 } } };
    expect(importarAjuste(exportarAjuste(a), lim).ajuste).toEqual(a);
    expect(importarAjuste('{ruim', lim).erros[0]).toMatch(/^JSON inválido/);
  });

  it('o ajuste chega no efetivo da rodada', () => {
    const efetivo = atributosEfetivos(dados, 'flame-libra-t125es', undefined, { 'flame-libra-t125es': { def: { valor: 2.5 } } });
    expect(efetivo.def).toBe(2.5);
  });
});
