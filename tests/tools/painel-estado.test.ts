// claude---(painel)
import { describe, it, expect } from 'vitest';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EstadoPainel } from '../../src/tools/painel/estado.ts';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados);
const novo = (): EstadoPainel => new EstadoPainel(catalogo, dados.tuning);
const RPM = 'fisica.lancadorRpm';
const BASE = catalogo.find((p) => p.chave === RPM)!.valor;

describe('EstadoPainel', () => {
  it('sem mexer em nada o tuning é o de disco, byte a byte (nunca se preenche com os sliders)', () => {
    const e = novo();
    expect(e.tuning()).toEqual(dados.tuning);
    expect(e.pendentes().size).toBe(0);
    expect(e.precisaAplicar()).toBe(false);
  });

  it('mudar põe só aquela chave no tuning; o Dados original não é tocado', () => {
    const e = novo();
    expect(e.mudar(RPM, 500)).toBe(true);
    expect(e.tuning()).toEqual({ ...dados.tuning, [RPM]: 500 });
    expect(e.dados(dados).tuning[RPM]).toBe(500);
    expect(dados.tuning[RPM]).toBeUndefined();
    expect(e.alterada(RPM)).toBe(true);
    expect(e.precisaAplicar()).toBe(true);
  });

  it('valor igual ao atual não é alteração; voltar ao original apaga a chave em vez de gravar o valor', () => {
    const e = novo();
    expect(e.mudar(RPM, BASE)).toBe(false);
    e.mudar(RPM, 500);
    expect(e.mudar(RPM, 500)).toBe(false);
    expect(e.mudar(RPM, BASE)).toBe(true);
    expect(e.pendentes().size).toBe(0);
    expect(e.tuning()).toEqual(dados.tuning);
    expect(RPM in e.tuning()).toBe(false);
  });

  it('chave fora do catálogo, de só leitura ou valor não finito não entram', () => {
    const e = novo();
    expect(e.mudar('nao.existe', 1)).toBe(false);
    expect(e.mudar('regras.pontosParaVencer', 5)).toBe(false);
    expect(e.mudar(RPM, NaN)).toBe(false);
    expect(e.pendentes().size).toBe(0);
  });

  it('precisaAplicar acompanha o que foi compilado; descartar volta ao disco', () => {
    const e = novo();
    e.mudar(RPM, 500);
    e.marcarAplicado();
    expect(e.precisaAplicar()).toBe(false);
    expect(e.descartar()).toEqual([RPM]);
    expect(e.precisaAplicar()).toBe(true); // o compilado tinha o valor, o tuning agora não
    expect(e.tuning()).toEqual(dados.tuning);
  });

  it('salvar vira o novo original: continua no tuning, sai dos pendentes, e voltar ao valor antigo passa a ser alteração', () => {
    const e = novo();
    e.mudar(RPM, 500);
    e.marcarAplicado();
    e.marcarSalvo(RPM);
    expect(e.pendentes().size).toBe(0);
    expect(e.tuning()[RPM]).toBe(500);
    expect(e.precisaAplicar()).toBe(false);
    expect(e.mudar(RPM, BASE)).toBe(true);
    expect(e.alterada(RPM)).toBe(true);
  });

  it('chave que já tinha tuning: voltar ao valor do disco não duplica nem apaga o do disco', () => {
    const chave = Object.keys(dados.tuning).find((c) => catalogo.some((p) => p.chave === c && p.calibravel))!; // qualquer chave que já tenha tuning
    expect(chave).toBeDefined();
    const e = novo();
    const disco = dados.tuning[chave]!;
    e.mudar(chave, disco * 1.1);
    e.mudar(chave, disco);
    expect(e.tuning()[chave]).toBe(disco);
    expect(e.pendentes().size).toBe(0);
  });
});

describe('o tuning em memória chega à compilação (a base do "ao vivo")', () => {
  it('compilar com estado.dados() muda a crista; o Dados original e o estado sem alteração compilam igual ao de hoje', async () => {
    const { compilarEstadio } = await import('../../src/content/compilar-estadio.ts');
    // soma das alturas: a crista mais baixa soma menos
    const somaAlturas = (d: typeof dados): number => compilarEstadio('bb10', d).alturas.reduce((m, h) => m + h, 0);
    const chave = 'estadios.bb10.crista.altura';
    const f = catalogo.find((p) => p.chave === chave)!.faixa!;
    const e = novo();
    expect(somaAlturas(e.dados(dados))).toBe(somaAlturas(dados)); // sem mexer: igual
    e.mudar(chave, f.min); // f.max não compila com o flancoDentro de hoje (subida íngreme demais): ver o teste abaixo
    expect(somaAlturas(e.dados(dados))).toBeLessThan(somaAlturas(dados));
    expect(somaAlturas(dados)).toBe(somaAlturas(novo().dados(dados))); // o original não foi tocado
  });

  it('combinação que não compila (altura máxima com o flanco de hoje) lança na compilação: o caso que o painel descarta e avisa', async () => {
    const { compilarEstadio } = await import('../../src/content/compilar-estadio.ts');
    const chave = 'estadios.bb10.crista.altura';
    const e = novo();
    e.mudar(chave, catalogo.find((p) => p.chave === chave)!.faixa!.max);
    expect(() => compilarEstadio('bb10', e.dados(dados))).toThrow(/flancoDentro/);
    e.descartar();
    expect(() => compilarEstadio('bb10', e.dados(dados))).not.toThrow();
  });
});

// claude---(ajustes) o perfil ativo é uma camada entre o disco e o que o dono mexeu: entra no tuning, não vira "alterado"
describe('EstadoPainel com perfil', () => {
  const AR = 'arcade.giro.ar';
  it('definir o perfil muda o tuning e pede R, mas nada fica pendente (o Salvar do F1 e da J não o grava)', () => {
    const e = novo();
    e.definirPerfil('teste', { [AR]: 0.3, 'chave.que.nao.existe': 1, [RPM]: Number.NaN });
    expect(e.tuning()).toEqual({ ...dados.tuning, [AR]: 0.3 });
    expect(e.valorDe(AR)).toBe(0.3);
    expect(e.pendentes().size).toBe(0);
    expect(e.precisaAplicar()).toBe(true); // a 1ª rodada da batalha já nasce com ele
    expect(e.perfilAtivo()).toEqual({ nome: 'teste', valores: { [AR]: 0.3 } });
  });

  it('mexer por cima do perfil é pendente; voltar ao valor do perfil deixa de ser; trocar de perfil leva a camada inteira', () => {
    const e = novo();
    e.definirPerfil('a', { [AR]: 0.3 });
    e.mudar(AR, 0.5);
    expect(e.alterada(AR)).toBe(true);
    e.mudar(AR, 0.3);
    expect(e.alterada(AR)).toBe(false);
    e.mudar(RPM, 500);
    e.definirPerfil(null, {});
    expect(e.tuning()).toEqual({ ...dados.tuning, [RPM]: 500 });
    expect(e.valorDe(AR)).toBe(catalogo.find((p) => p.chave === AR)!.valor);
  });

  it('salvar no disco uma chave do perfil: o valor em uso não muda e ela sai da camada', () => {
    const e = novo();
    e.definirPerfil('a', { [AR]: 0.3 });
    e.mudar(AR, 0.4);
    e.marcarAplicado();
    e.marcarSalvo(AR);
    expect(e.valorDe(AR)).toBe(0.4);
    expect(e.perfilAtivo().valores).toEqual({});
    expect(e.precisaAplicar()).toBe(false);
  });
});
