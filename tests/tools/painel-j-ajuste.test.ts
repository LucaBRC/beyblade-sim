// claude---(painel-j)
// Atributos personalizados na seleção: os botões − / + / padrão (AjusteDoDono), a marca no número, a guarda por bey, e o ajuste
// chegando à rodada (o dano que o bey recebe cai na proporção do DEF) e ao replay. O repo não tem DOM no vitest: HTML em string.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { compilarParamsAtributos } from '../../src/content/atributos-arcade.ts';
import { atributosEfetivos } from '../../src/content/atributos-rodada.ts';
import { arcadeDaRodada } from '../../src/content/atributos-rodada.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { primeiraDivergencia, rodarReplay, type Replay } from '../../src/tools/replay.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { AjusteDoDono, CHAVE_AJUSTE, CHAVE_AJUSTE_V3, PASSO, PASSO_NOTA } from '../../src/tools/visao/selecao/ajuste.ts';
import { atributosDaFicha, chaveAtributos, htmlAtributos } from '../../src/tools/visao/selecao/atributos.ts';
import type { Guarda } from '../../src/tools/visao/preset-guardado.ts';

// claude---(j-ajustes) o padrão agora é o Atributos v3 (nota 0–10); estes testes são da escala antiga de 0–2, então desligam o v3 (o v3 tem os seus no fim)
const padrao = await carregarDadosNode();
const dados = { ...padrao, tuning: { ...padrao.tuning, 'arcade.atributos.modelo': 0 } };
const k = compilarParamsAtributos(dados)!;
const GALAXY = 'galaxy-pegasus-w105r2f', LIBRA = 'flame-libra-t125es';
const memoria = (inicial?: string): Guarda & { mapa: Map<string, string> } => {
  const mapa = new Map<string, string>(inicial ? [[CHAVE_AJUSTE, inicial]] : []);
  return { mapa, getItem: (c) => mapa.get(c) ?? null, setItem: (c, v) => { mapa.set(c, v); } };
};

describe('AjusteDoDono: − / + / padrão', () => {
  it('+ soma 0,05 ao valor efetivo, − tira, padrão volta ao das peças (e some do ajuste)', () => {
    const a = new AjusteDoDono(dados, null);
    const medido = atributosEfetivos(dados, LIBRA).def;
    expect(a.atual()).toBeUndefined();
    expect(a.mudar(LIBRA, undefined, 'def', 'mais')).toBe(true);
    const mais = atributosEfetivos(dados, LIBRA, undefined, a.atual()).def;
    expect(mais).toBeCloseTo(Math.round((medido + PASSO) * 100) / 100, 12);
    a.mudar(LIBRA, undefined, 'def', 'mais');
    expect(atributosEfetivos(dados, LIBRA, undefined, a.atual()).def).toBeCloseTo(Math.round((mais + PASSO) * 100) / 100, 12);
    a.mudar(LIBRA, undefined, 'def', 'padrao');
    expect(a.atual()).toBeUndefined();
    expect(atributosEfetivos(dados, LIBRA, undefined, a.atual()).def).toBe(medido);
  });

  it('só o atributo mexido muda; os outros e os outros beys ficam como estavam', () => {
    const a = new AjusteDoDono(dados, null);
    a.mudar(LIBRA, undefined, 'atk', 'menos');
    expect(Object.keys(a.atual()!)).toEqual([LIBRA]);
    expect(Object.keys(a.atual()![LIBRA]!)).toEqual(['atk']);
    expect(atributosEfetivos(dados, GALAXY, undefined, a.atual())).toEqual(atributosEfetivos(dados, GALAXY));
  });

  it('para no limiteMin e no limiteMax de data/arcade.ts, com o valor exato do limite', () => {
    const a = new AjusteDoDono(dados, null);
    for (let n = 0; n < 100; n++) a.mudar(LIBRA, undefined, 'sta', 'mais');
    expect(atributosEfetivos(dados, LIBRA, undefined, a.atual()).sta).toBe(k.limiteMax);
    expect(a.mudar(LIBRA, undefined, 'sta', 'mais')).toBe(false);
    for (let n = 0; n < 100; n++) a.mudar(LIBRA, undefined, 'sta', 'menos');
    expect(atributosEfetivos(dados, LIBRA, undefined, a.atual()).sta).toBe(k.limiteMin);
    expect(a.mudar(LIBRA, undefined, 'sta', 'menos')).toBe(false);
    const fim = atributosDaFicha(dados, LIBRA, undefined, a.atual())!.linhas[2];
    expect([fim.noMin, fim.noMax]).toEqual([true, false]);
  });

  it('fica lembrado por bey (JSON no localStorage) e volta ao reabrir; o que a guarda tem de lixo é ignorado', () => {
    const g = memoria();
    const a = new AjusteDoDono(dados, g);
    a.mudar(LIBRA, undefined, 'def', 'mais');
    a.mudar(GALAXY, undefined, 'atk', 'menos');
    expect(JSON.parse(g.mapa.get(CHAVE_AJUSTE)!)).toHaveProperty(LIBRA);
    expect(new AjusteDoDono(dados, g).atual()).toEqual(a.atual());
    for (
      const lixo of ['{', '{"nao-existe":{"atk":{"valor":1}}}', `{"${LIBRA}":{"atk":{"valor":99}}}`]
    ) expect(new AjusteDoDono(dados, memoria(lixo)).atual()).toBeUndefined();
    const quebrada: Guarda = { getItem: () => { throw new Error('bloqueado'); }, setItem: () => { throw new Error('bloqueado'); } };
    const q = new AjusteDoDono(dados, quebrada);
    expect(() => q.mudar(LIBRA, undefined, 'def', 'mais')).not.toThrow();
    expect(q.atual()).toBeDefined();
  });
});

describe('a marca e os botões na seleção (HTML)', () => {
  it('sem ajuste: nenhuma marca; com ajuste: número marcado, "padrão" só nele, e a chave de redesenho muda', () => {
    const a = new AjusteDoDono(dados, null);
    const antes = atributosDaFicha(dados, LIBRA, undefined, a.atual())!;
    a.mudar(LIBRA, undefined, 'def', 'mais');
    const depois = atributosDaFicha(dados, LIBRA, undefined, a.atual())!;
    expect(antes.linhas.map((l) => l.personalizado)).toEqual([false, false, false]);
    expect(depois.linhas.map((l) => l.personalizado)).toEqual([false, true, false]);
    expect(chaveAtributos(depois)).not.toBe(chaveAtributos(antes));
    const h = htmlAtributos(depois, true);
    expect(h.match(/data-acao="menos"/g)).toHaveLength(3);
    expect(h.match(/data-acao="mais"/g)).toHaveLength(3);
    expect(h.match(/data-acao="padrao"/g)).toHaveLength(1);
    expect(h).toContain('class="atr def custom"');
    expect(htmlAtributos(depois)).not.toContain('data-acao'); // a comparação (Tab) não leva botões
  });
});

describe('o ajuste chega à rodada e ao replay', () => {
  // dois beys diferentes (o ajuste é por bey: num espelho valeria nos dois lados)
  const base = compilarArcade(dados);
  const ctx = criarContexto(dados);
  /** o dano extra que o 2P (corpo 1) recebe no 1º tick de dano; as duas rodadas são idênticas até ele (o dano vem depois do solver). */
  function danoDoPrimeiroTick(ajuste?: Parameters<typeof novaRodada>[6]): { tick: number; dano: number } {
    const r = novaRodada(ctx, GALAXY, LIBRA, 5, base, [], ajuste);
    for (let n = 0; n < 6000; n++) {
      avancar(r, ctx);
      const d = r.mundo.estadoArcade.sequencia[1] as number;
      if (d > 0) return { tick: r.mundo.tick, dano: d };
    }
    throw new Error('sem choque em 6000 ticks');
  }

  it('DEF do 2P em +0,30: o dano que ele recebe no 1º golpe cai na razão DEF antigo ÷ DEF novo', () => {
    const def0 = atributosEfetivos(dados, LIBRA).def;
    const sem = danoDoPrimeiroTick();
    const com = danoDoPrimeiroTick({ [LIBRA]: { def: { valor: def0 + 0.3 } } });
    expect(com.tick).toBe(sem.tick);
    expect(com.dano / sem.dano).toBeCloseTo(def0 / (def0 + 0.3), 9);
    expect(com.dano).toBeLessThan(sem.dano);
  });

  it('a rodada leva os atributos efetivos (com o ajuste) em `corpos`; sem ajuste, os medidos', () => {
    const aj = { [GALAXY]: { atk: { valor: 1.2 } } };
    expect(novaRodada(ctx, GALAXY, LIBRA, 5, base, [], aj).mundo.arcade.corpos![0]!.atk).toBe(1.2);
    expect(novaRodada(ctx, GALAXY, LIBRA, 5, base).mundo.arcade.corpos).toEqual(arcadeDaRodada(dados, base, [GALAXY, LIBRA]).regras.corpos);
  });

  it('o replay guarda o ajuste (as regras com `corpos` vão nele) e reproduz; é outro jogo que sem ajuste', () => {
    const aj = { [LIBRA]: { def: { valor: 1.9 }, sta: { valor: 0.4 } } };
    const { hashes: _h, ...ponto } = JSON.parse(
      readFileSync(fileURLToPath(new URL('../replays/arcade-pegasus-libra.json', import.meta.url)), 'utf8')
    ) as Replay;
    const arcade = arcadeDaRodada(dados, base, ponto.beys, [], aj);
    ponto.ticks = 3000;
    const gravado = JSON.parse(JSON.stringify({ ...ponto, arcade })) as Omit<Replay, 'hashes'>;
    expect(gravado.arcade!.regras.corpos![1]).toMatchObject({ def: 1.9, sta: 0.4 }); // o 2P do replay: o Libra
    const a = rodarReplay(gravado, dados), b = rodarReplay(gravado, dados);
    expect(primeiraDivergencia(a, b)).toBeNull();
    const medido = JSON.parse(JSON.stringify({ ...ponto, arcade: arcadeDaRodada(dados, base, ponto.beys) })) as Omit<Replay, 'hashes'>;
    expect(rodarReplay(medido, dados).at(-1)!.hash).not.toBe(a.at(-1)!.hash);
  });
});

// claude---(j-ajustes) com o v3 (padrão), o − / + anda em nota: 0,25, preso em 0 e 10, guardado na chave da nota
describe('AjusteDoDono com o v3 (nota 0–10)', () => {
  it('+ soma 0,25 (não 0,05), − tira, para exatamente em 0 e em 10, e guarda na chave do v3', () => {
    const g = memoria(), a = new AjusteDoDono(padrao, g);
    const medido = atributosEfetivos(padrao, LIBRA).def;
    a.mudar(LIBRA, undefined, 'def', 'mais');
    expect(atributosEfetivos(padrao, LIBRA, undefined, a.atual()).def).toBeCloseTo(Math.round((medido + PASSO_NOTA) * 100) / 100, 12);
    for (let n = 0; n < 60; n++) a.mudar(LIBRA, undefined, 'def', 'mais');
    expect(atributosEfetivos(padrao, LIBRA, undefined, a.atual()).def).toBe(10);
    expect(a.mudar(LIBRA, undefined, 'def', 'mais')).toBe(false);
    for (let n = 0; n < 60; n++) a.mudar(LIBRA, undefined, 'def', 'menos');
    expect(atributosEfetivos(padrao, LIBRA, undefined, a.atual()).def).toBe(0);
    expect(a.mudar(LIBRA, undefined, 'def', 'menos')).toBe(false);
    expect(g.mapa.has(CHAVE_AJUSTE_V3)).toBe(true);
    expect(g.mapa.has(CHAVE_AJUSTE)).toBe(false);
  });
});
