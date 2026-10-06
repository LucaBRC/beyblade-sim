// claude---(selecao-c-padrao)
// O layout C é a única tela de seleção (o dono aposentou a de antes em 06-10-2026): não há toggle `arcade.selecao.layoutC` nem `?selecaoC`; só se
// escolhe a paleta (`arcade.selecao.paleta`: 1 neon ciano, 2 brasa, 3 galáxia), pelo F1/J ou por `?paleta=N`. A tela antiga e o que só ela usava saíram.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { listarParametros } from '../../src/content/parametros.ts';
import { paletaDoLayoutC } from '../../src/content/selecao-ligada.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import { vaiAoF1 } from '../../src/tools/visao/canal-arcade-tipos.ts';
import { paletaDaSelecao } from '../../src/tools/visao/selecao/criar-tela.ts';

const dados = await carregarDadosNode();
const PALETA = 'arcade.selecao.paleta', TOGGLE_ANTIGO = 'arcade.selecao.layoutC';
const url = (q: string) => new URLSearchParams(q);
const dir = (p: string): string => new URL(`../../src/tools/visao/${p}`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const fonte = (p: string): string => readFileSync(dir(p), 'utf8');

describe('paleta da seleção (o toggle do layout C saiu)', () => {
  it('a paleta é 1 no tuning de data/, 3 quando o tuning diz 3, e sem o grupo em data/ é 1', () => {
    expect(paletaDoLayoutC(dados)).toBe(1);
    expect(paletaDoLayoutC({ ...dados, tuning: { ...dados.tuning, [PALETA]: 3 } })).toBe(3);
    expect(paletaDoLayoutC({ ...dados, arcade: null })).toBe(1);
  });

  it('no catálogo só a paleta (o toggle saiu), no Em teste como escolha com nome, e o canal a leva ao F1 em qualquer preset', () => {
    const p = listarParametros(dados);
    expect(p.find((x) => x.chave === PALETA)).toMatchObject({ bloco: 'arcade', valor: 1, usada: true, tuning: true });
    expect(p.some((x) => x.chave === TOGGLE_ANTIGO)).toBe(false);
    expect(EM_TESTE.some((i) => i.chave === TOGGLE_ANTIGO || (i.numeros ?? []).includes(TOGGLE_ANTIGO))).toBe(false);
    expect(EM_TESTE.find((i) => i.chave === PALETA)?.opcoes?.map((o) => o.nome)).toEqual(['Neon ciano', 'Brasa', 'Galáxia']);
    expect(vaiAoF1(PALETA)).toBe(true);
  });

  it('a paleta vem do ?paleta=N (ganha) ou do F1, presa em 1 a 3; ?selecaoC não existe mais', () => {
    const f1 = (m: Record<string, number>) => (k: string) => m[k];
    expect(paletaDaSelecao(f1({}), url(''))).toBe(1);
    expect(paletaDaSelecao(f1({ [PALETA]: 3 }), url(''))).toBe(3);
    expect(paletaDaSelecao(f1({ [PALETA]: 3 }), url('paleta=2'))).toBe(2);
    expect(paletaDaSelecao(f1({}), url('paleta=9'))).toBe(3);
    expect(paletaDaSelecao(f1({}), url('paleta=0'))).toBe(1);
    expect(paletaDaSelecao(f1({}), url('paleta=abc'))).toBe(1);
    expect(paletaDaSelecao(f1({ [PALETA]: 2 }), url('selecaoC=0'))).toBe(2); // a URL antiga não desliga nada: não há tela de antes
    expect(fonte('interface-batalha.ts')).not.toMatch(/selecaoC|layoutC/);
  });

  it('a tela antiga e o que só ela usava saíram; criar-tela sempre cria a C', () => {
    const antigos = ['selecao/tela.ts', 'selecao/lado.ts', 'selecao/grade.ts', 'selecao/rodape.ts', 'selecao/rodape.css'];
    for (const f of antigos) expect(existsSync(dir(f)), f).toBe(false);
    for (const f of ['selecao/tela-c.ts', 'selecao/ligacao.ts', 'selecao/selecao.css']) expect(existsSync(dir(f)), f).toBe(true);
    expect(fonte('selecao/criar-tela.ts')).toContain('new TelaSelecaoC(l, paleta)');
    expect(fonte('selecao/criar-tela.ts')).not.toContain("'./tela.ts'");
    expect(fonte('index.html')).not.toContain('rodape.css');
  });
});
