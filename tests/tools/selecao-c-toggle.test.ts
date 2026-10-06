// claude---(selecao-c) o toggle do layout C da seleção (`arcade.selecao.layoutC`) e a paleta (`arcade.selecao.paleta`): desligado por padrão,
// no catálogo e no Em teste da janela J; a URL e o F1 escolhem a tela e a paleta.
import { describe, expect, it } from 'vitest';
import { listarParametros } from '../../src/content/parametros.ts';
import { paletaDoLayoutC, selecaoCLigada } from '../../src/content/selecao-ligada.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import { vaiAoF1 } from '../../src/tools/visao/canal-arcade-tipos.ts';
import { paletaDaSelecao } from '../../src/tools/visao/selecao/criar-tela.ts';

const dados = await carregarDadosNode();
const LIGADO = 'arcade.selecao.layoutC', PALETA = 'arcade.selecao.paleta';
const url = (q: string) => new URLSearchParams(q);

describe('toggle do layout C', () => {
  it('desligado no tuning de data/ (a seleção de antes), paleta 1; ligado com 1; sem o grupo em data/, desligado', () => {
    expect(selecaoCLigada(dados)).toBe(false);
    expect(paletaDoLayoutC(dados)).toBe(1);
    expect(selecaoCLigada({ ...dados, tuning: { ...dados.tuning, [LIGADO]: 1 } })).toBe(true);
    expect(paletaDoLayoutC({ ...dados, tuning: { ...dados.tuning, [PALETA]: 3 } })).toBe(3);
    expect(selecaoCLigada({ ...dados, arcade: null })).toBe(false);
  });
  it('no catálogo (bloco arcade, usado, com tuning) e no Em teste; o canal o leva ao F1 em qualquer preset', () => {
    const p = listarParametros(dados);
    expect(p.find((x) => x.chave === LIGADO)).toMatchObject({ bloco: 'arcade', valor: 0, usada: true, tuning: true });
    expect(p.find((x) => x.chave === PALETA)).toMatchObject({ bloco: 'arcade', valor: 1, usada: true, tuning: true });
    expect(EM_TESTE.find((i) => i.chave === LIGADO)?.numeros).toEqual([PALETA]);
    expect(vaiAoF1(LIGADO) && vaiAoF1(PALETA)).toBe(true);
  });
  it('a tela vem do F1 ou do ?selecaoC=1; a paleta, do ?paleta=N ou do F1 (presa em 1 a 3)', () => {
    const f1 = (m: Record<string, number>) => (k: string) => m[k];
    expect(paletaDaSelecao(f1({}), url(''))).toBe(0);
    expect(paletaDaSelecao(f1({ [LIGADO]: 0 }), url('paleta=2'))).toBe(0); // a paleta sozinha não liga a tela nova
    expect(paletaDaSelecao(f1({ [LIGADO]: 1, [PALETA]: 1 }), url(''))).toBe(1);
    expect(paletaDaSelecao(f1({ [LIGADO]: 1, [PALETA]: 3 }), url(''))).toBe(3);
    expect(paletaDaSelecao(f1({}), url('selecaoC=1'))).toBe(1);
    expect(paletaDaSelecao(f1({ [PALETA]: 3 }), url('selecaoC=1&paleta=2'))).toBe(2);
    expect(paletaDaSelecao(f1({}), url('selecaoC=1&paleta=9'))).toBe(3);
    expect(paletaDaSelecao(f1({}), url('selecaoC=1&paleta=abc'))).toBe(1);
    // claude---(selecao-c) ?selecaoC=0 desliga (a URL ganha do F1); antes bastava o nome na URL para ligar (apontado pelo Crítico)
    expect(paletaDaSelecao(f1({}), url('selecaoC=0'))).toBe(0);
    expect(paletaDaSelecao(f1({ [LIGADO]: 1 }), url('selecaoC=0'))).toBe(0);
  });
});
