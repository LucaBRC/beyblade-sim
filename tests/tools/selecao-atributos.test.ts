// claude---(selecao-atributos) ATK/DEF/STA na seleção: o mesmo número da batalha (atributosEfetivos), no modo e com o
// ajuste, e a barra na escala piso–teto de data/arcade.ts. O repo não tem DOM no vitest (sem jsdom): testa o HTML em string.
import { describe, expect, it } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { atributosEfetivos } from '../../src/content/atributos-rodada.ts';
import { compilarParamsAtributos } from '../../src/content/atributos-arcade.ts';
import { atributosDaFicha, chaveAtributos, htmlAtributos } from '../../src/tools/visao/selecao/atributos.ts';

const dados = await carregarDadosNode();
const k = compilarParamsAtributos(dados)!;
const GALAXY = 'galaxy-pegasus-w105r2f', LIBRA = 'flame-libra-t125es', DIABLO = 'diablo-nemesis-x-d';

describe('atributos da ficha = atributosEfetivos', () => {
  it.each([GALAXY, LIBRA, DIABLO])('%s: valor, texto com 2 casas e fração na escala piso–teto', (id) => {
    const a = atributosDaFicha(dados, id)!, e = atributosEfetivos(dados, id);
    expect(a.piso).toBe(k.piso);
    expect(a.teto).toBe(k.teto);
    expect(a.linhas.map((l) => l.rotulo)).toEqual(['ATK', 'DEF', 'STA']);
    for (const l of a.linhas) {
      expect(l.valor).toBe(e[l.chave]);
      expect(l.texto).toBe(e[l.chave].toFixed(2).replace('.', ','));
      expect(l.fracao).toBeCloseTo((e[l.chave] - k.piso) / (k.teto - k.piso), 12);
    }
  });
  it('o tipo aparece: Galaxy com ATK no teto, Libra com STA o maior dos dela, Diablo com DEF e STA no teto', () => {
    const v = (id: string) => Object.fromEntries(atributosDaFicha(dados, id)!.linhas.map((l) => [l.chave, l.valor]));
    const g = v(GALAXY), l = v(LIBRA), d = v(DIABLO);
    expect(g['atk']).toBe(k.teto);
    expect(g['atk']).toBeGreaterThan(Math.max(g['def']!, g['sta']!));
    expect(l['sta']).toBeGreaterThan(Math.max(l['atk']!, l['def']!));
    expect([d['def'], d['sta']]).toEqual([k.teto, k.teto]);
    expect(d['def']! + d['sta']!).toBeGreaterThan(g['def']! + g['sta']!);
  });
  it('o modo muda os números (Diablo Nemesis no ataque S perde DEF) e a chave de redesenho junto', () => {
    const padrao = atributosDaFicha(dados, DIABLO)!, s = atributosDaFicha(dados, DIABLO, 'ataque-s')!;
    expect(s.linhas[1].valor).toBe(atributosEfetivos(dados, DIABLO, 'ataque-s').def);
    expect(s.linhas[1].valor).toBeLessThan(padrao.linhas[1].valor);
    expect(chaveAtributos(s)).not.toBe(chaveAtributos(padrao));
  });
  it('o ajuste do dono entra; acima do teto a barra enche e o número diz o resto; abaixo do piso, barra vazia', () => {
    const a = atributosDaFicha(dados, LIBRA, undefined, { [LIBRA]: { atk: { valor: 2.5 }, def: { valor: 0.4 }, sta: { mult: 1.1 } } })!;
    expect(a.linhas[0]).toMatchObject({ valor: 2.5, texto: '2,50', fracao: 1 });
    expect(a.linhas[1]).toMatchObject({ valor: 0.4, texto: '0,40', fracao: 0 });
    expect(a.linhas[2].valor).toBeCloseTo(atributosEfetivos(dados, LIBRA).sta * 1.1, 12);
  });
});

describe('HTML das barras', () => {
  it('três barras com a classe da cor, a largura da fração e o número', () => {
    const a = atributosDaFicha(dados, GALAXY)!;
    const h = htmlAtributos(a);
    expect(h.match(/class="atr (atk|def|sta)"/g)).toEqual(['class="atr atk"', 'class="atr def"', 'class="atr sta"']);
    expect(h).toContain('<span>ATK</span><div class="trilho"><i style="width:100.0%"></i></div><b>1,60</b>');
    expect(h).toContain(`<b>${a.linhas[1].texto}</b>`);
    expect(htmlAtributos(null)).toBe('');
  });
});
