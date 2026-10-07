// claude---(modos-ui)
// Os modos na seleção (layout C): a ficha leva a descrição de cada modo, a linha "Modos: A · B · C" e o rótulo da tecla (K no 1P, Shift+K no 2P) saem de
// funções puras, e a descrição vai no title de cada chip (o painel não tem altura para mais uma linha: 282 / 350 / 394 do layout ficam como estão).
import { describe, expect, it } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { htmlModos, linhaDeModos } from '../../src/tools/visao/selecao/c/modos-c.ts';
import { fichaDoBey } from '../../src/tools/visao/selecao/ficha.ts';
import type { Ficha } from '../../src/tools/visao/selecao/ficha.ts';

const dados = await carregarDadosNode();

describe('ficha: os modos com a descrição', () => {
  it('os nomes e as descrições vêm de data/beys, na mesma ordem (a descrição é "" quando o modo não tem texto)', () => {
    const f = fichaDoBey(dados, 'death-quetzalcoatl-125rdf'), b = dados.beys.get('death-quetzalcoatl-125rdf')!;
    expect(f.modos).toEqual(['Ataque', 'Defesa']);
    expect(f.descricoesDosModos).toEqual(b.modos!.map((m) => m.descricao ?? ''));
    expect(f.descricoesDosModos!.every((d) => d.length > 0)).toBe(true);
    const comum = fichaDoBey(dados, 'storm-pegasus-105rf');
    expect([comum.modos, comum.descricoesDosModos]).toEqual([[], []]);
  });
});

describe('linha de modos do painel', () => {
  const death = fichaDoBey(dados, 'death-quetzalcoatl-125rdf');

  it('"Modos: A · B · C" com os nomes; vazio para o bey sem modos', () => {
    expect(linhaDeModos(death)).toBe('Modos: Ataque · Defesa');
    expect(linhaDeModos(fichaDoBey(dados, 'diablo-nemesis-x-d'))).toBe('Modos: Ataque · XF · Ataque · S · Ataque · S²D · Ultimate Balance');
    expect(linhaDeModos(fichaDoBey(dados, 'storm-pegasus-105rf'))).toBe('');
  });

  it('um chip por modo com a descrição no title, o ativo marcado, e a tecla do lado no rótulo (K no 1P, Shift+K no 2P)', () => {
    const [d0, d1] = death.descricoesDosModos!;
    const h = htmlModos(death, 0, 1);
    expect(h).toContain('<span class="mk">K</span>');
    expect(h).toContain(`<div data-modo="0" class="" title="${d0}">Ataque</div>`);
    expect(h).toContain(`<div data-modo="1" class="on" title="${d1}">Defesa</div>`);
    expect(h).toContain('title="Modos: Ataque · Defesa. K troca o modo (Shift+K, o do 2P).');
    expect(htmlModos(death, 1, 0)).toContain('<span class="mk">Shift+K</span>');
    expect(htmlModos(death, 1, 0)).toContain('Shift+K troca o modo');
  });

  it('bey sem modos não ganha linha; modo sem texto fica sem title; aspas e < no texto são escapados', () => {
    expect(htmlModos(fichaDoBey(dados, 'storm-pegasus-105rf'), 0, 0)).toBe('');
    const f = { ...death, modos: ['A<b>', 'B'], descricoesDosModos: ['diz "oi" & tchau', ''] } as Ficha;
    const h = htmlModos(f, 0, 0);
    expect(h).toContain('title="diz &quot;oi&quot; &amp; tchau">A&lt;b&gt;</div>');
    expect(h).toContain('<div data-modo="1" class="">B</div>');
  });
});
