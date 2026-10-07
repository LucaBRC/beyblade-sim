// claude---(comparacao-3d) claude---(variacoes-grade)
// As duas opções de tela da seleção que a J liga: `arcade.selecao.comparacao3d` (0 = a comparação de sempre, o padrão; 1 = cada bey de lado em 3D) e
// `arcade.selecao.variacoes` (0 = Soltas, o padrão do dono; 1 = Agrupadas, o dropdown). Aqui só o que depende de data/: o valor padrão, o catálogo, o Em teste
// da J e o F1; o catálogo carrega UMA vez por arquivo. O comportamento das telas está em comparacao-3d.test.ts e selecao-variacoes-grade.test.ts.
import { describe, expect, it } from 'vitest';
import { CHAVE_COMPARACAO_3D, CHAVE_VARIACOES, comparacao3dLigada, variacoesAgrupadas } from '../../src/content/selecao-ligada.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import { vaiAoF1 } from '../../src/tools/visao/canal-arcade-tipos.ts';
import { comparacao3dDaSelecao, variacoesAgrupadasDaSelecao } from '../../src/tools/visao/selecao/criar-tela.ts';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados);

describe('arcade.selecao.comparacao3d', () => {
  it('desligado no data/; liga com 1; sem o grupo em data/, desligado', () => {
    expect(comparacao3dLigada(dados)).toBe(false);
    expect(comparacao3dLigada({ ...dados, tuning: { ...dados.tuning, [CHAVE_COMPARACAO_3D]: 1 } })).toBe(true);
    expect(comparacao3dLigada({ ...dados, arcade: null })).toBe(false);
  });

  it('está no catálogo (bloco arcade, valor 0, usado), no Em teste (visual, liga com 1) e vai ao F1 em todo preset', () => {
    expect(catalogo.find((p) => p.chave === CHAVE_COMPARACAO_3D)).toMatchObject({ bloco: 'arcade', valor: 0, usada: true });
    expect(EM_TESTE.find((i) => i.chave === CHAVE_COMPARACAO_3D)).toMatchObject({ grupo: 'visual', ligar: 1 });
    expect(vaiAoF1(CHAVE_COMPARACAO_3D)).toBe(true);
  });

  it('a seleção lê o F1/J (≥ 0,5) e a URL ganha (?comparacao3d=1 liga, =0 desliga); sem nada, desligada', () => {
    const sem = new URLSearchParams('');
    expect(comparacao3dDaSelecao(() => undefined, sem)).toBe(false);
    expect(comparacao3dDaSelecao(() => 1, sem)).toBe(true);
    expect(comparacao3dDaSelecao(() => 0, sem)).toBe(false);
    expect(comparacao3dDaSelecao(() => 0, new URLSearchParams('comparacao3d=1'))).toBe(true);
    expect(comparacao3dDaSelecao(() => 1, new URLSearchParams('comparacao3d=0'))).toBe(false);
  });
});

describe('arcade.selecao.variacoes', () => {
  it('soltas (0) por padrão em data/; agrupadas (1) liga; sem o grupo em data/, soltas', () => {
    expect(variacoesAgrupadas(dados)).toBe(false);
    expect(variacoesAgrupadas({ ...dados, tuning: { ...dados.tuning, [CHAVE_VARIACOES]: 1 } })).toBe(true);
    expect(variacoesAgrupadas({ ...dados, arcade: null })).toBe(false);
  });

  it('está no catálogo (valor 0, usada), no Em teste com as opções Soltas e Agrupadas, e vai ao F1', () => {
    expect(catalogo.find((p) => p.chave === CHAVE_VARIACOES)).toMatchObject({ bloco: 'arcade', valor: 0, usada: true });
    const item = EM_TESTE.find((i) => i.chave === CHAVE_VARIACOES)!;
    expect(item).toMatchObject({ nome: 'Variações na grade', grupo: 'partida', ligar: 1 });
    expect(item.opcoes!.map((o) => [o.valor, o.nome])).toEqual([[0, 'Soltas'], [1, 'Agrupadas']]);
    expect(vaiAoF1(CHAVE_VARIACOES)).toBe(true);
  });

  it('a seleção lê o F1/J (1 = agrupadas) e a URL ganha (?variacoes=agrupadas | soltas); sem nada, soltas', () => {
    const sem = new URLSearchParams('');
    expect(variacoesAgrupadasDaSelecao(() => undefined, sem)).toBe(false);
    expect(variacoesAgrupadasDaSelecao(() => 0, sem)).toBe(false);
    expect(variacoesAgrupadasDaSelecao(() => 1, sem)).toBe(true);
    expect(variacoesAgrupadasDaSelecao(() => 0, new URLSearchParams('variacoes=agrupadas'))).toBe(true);
    expect(variacoesAgrupadasDaSelecao(() => 1, new URLSearchParams('variacoes=soltas'))).toBe(false);
  });
});
