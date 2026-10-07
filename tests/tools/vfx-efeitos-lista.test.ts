// claude---(ux-efeitos)
// A lista dos efeitos da tecla V (3 looks antigos + as direções), com nome e descrição para o dono. Sem buraco: cada look e cada direção tem
// título e uma linha de descrição; o padrão (impacto arena) se acha pela sigla, nunca por número; e a lista cresce sozinha quando entra look novo.
import { describe, expect, it } from 'vitest';
import { DIRECOES } from '../../src/tools/visao/vfx/direcoes/index.ts';
import { lookDe } from '../../src/tools/visao/vfx/direcoes/ponte.ts';
import { EFEITOS, INDICE_PADRAO, SIGLA_PADRAO, indiceDoValor, valorDoIndice } from '../../src/tools/visao/vfx/efeitos-lista.ts';
import { LOOKS } from '../../src/tools/visao/vfx/looks.ts';

describe('lista de efeitos (tecla V)', () => {
  it('um item por look antigo e por direção, na ordem em que o V as alcança', () => {
    expect(EFEITOS).toHaveLength(LOOKS.length + DIRECOES.length);
    EFEITOS.forEach((e, i) => expect(e.indice, e.titulo).toBe(i));
    expect(EFEITOS.slice(0, LOOKS.length).map((e) => e.sigla)).toEqual(LOOKS.map(() => null));
    expect(EFEITOS.slice(LOOKS.length).map((e) => e.sigla)).toEqual(DIRECOES.map((d) => d.sigla));
  });

  it('todos têm título e uma linha de descrição (sem buraco, sem quebra de linha, sem repetir)', () => {
    for (const e of EFEITOS) {
      expect(e.titulo.trim().length, `título de ${e.indice}`).toBeGreaterThan(2);
      expect(e.descricao.trim().length, `descrição de ${e.titulo}`).toBeGreaterThan(20);
      expect(e.descricao, e.titulo).not.toMatch(/[\r\n]/);
      expect(e.descricao.length, e.titulo).toBeLessThanOrEqual(150);
    }
    expect(new Set(EFEITOS.map((e) => e.titulo)).size).toBe(EFEITOS.length);
    expect(new Set(EFEITOS.map((e) => e.descricao)).size).toBe(EFEITOS.length);
  });

  it('cada look e cada direção carrega o próprio título e descrição (a lista só os lê)', () => {
    LOOKS.forEach((l, i) => expect(EFEITOS[i]).toMatchObject({ titulo: l.titulo, descricao: l.descricao }));
    DIRECOES.forEach((d, i) => expect(EFEITOS[LOOKS.length + i]).toMatchObject({ titulo: d.titulo, descricao: d.descricao }));
  });

  it('lookDe leva o título e a descrição da direção (o aviso do V lê do look que entrou)', () => {
    for (const d of DIRECOES) expect(lookDe(d)).toMatchObject({ titulo: d.titulo, descricao: d.descricao, nome: d.nome });
  });

  it('o padrão é o impacto (arena), achado pela sigla D e não por número', () => {
    expect(SIGLA_PADRAO).toBe('D');
    expect(INDICE_PADRAO).toBe(LOOKS.length + DIRECOES.findIndex((d) => d.sigla === 'D'));
    expect(EFEITOS[INDICE_PADRAO]!.sigla).toBe('D');
  });
});

describe('o valor guardado em arcade.visual.efeito', () => {
  it('0 é o padrão (a sigla D); os outros seguem a ordem do V com números colados (1, 2, 3...), sem buraco nem repetição', () => {
    expect(valorDoIndice(INDICE_PADRAO)).toBe(0);
    expect(indiceDoValor(0)).toBe(INDICE_PADRAO);
    for (const e of EFEITOS) expect(indiceDoValor(valorDoIndice(e.indice)), e.titulo).toBe(e.indice);
    const valores = EFEITOS.map((e) => valorDoIndice(e.indice)).sort((a, b) => a - b);
    expect(valores).toEqual(EFEITOS.map((_, i) => i)); // 0 a N − 1, cada um uma vez
  });

  it('valor fora do registro (a faixa tem folga até 20), negativo ou quebrado vira o padrão; decimal arredonda', () => {
    for (const v of [-1, EFEITOS.length, 20, 99, Number.NaN, Infinity, -Infinity]) expect(indiceDoValor(v), String(v)).toBe(INDICE_PADRAO);
    expect(indiceDoValor(1.4)).toBe(indiceDoValor(1));
    expect(indiceDoValor(1.6)).toBe(indiceDoValor(2));
  });

  it('o maior número guardado cabe na faixa de data/ (0 a 20): efeito novo demais pede faixa maior', () => {
    expect(EFEITOS.length - 1).toBeLessThanOrEqual(20);
  });
});

// claude---(ux-efeitos) pedido da Lâmina (critica-ux-efeitos.md): o valor guardado em arcade.visual.efeito é POSICIONAL. O que o dono salvou hoje tem que
// continuar sendo o mesmo efeito quando entrar look novo: o look novo entra NO FIM de DIRECOES (efeitos-lista.ts) e ganha uma linha no fim desta tabela;
// nunca no meio, nunca trocando a ordem. Se este teste falha depois de mexer na ordem, os valores já salvos passaram a abrir outro efeito.
describe('o valor guardado → o efeito (fixado: o valor é posicional)', () => {
  /** [valor guardado, sigla da direção ou título do look antigo] — os 11 de hoje */
  const SALVO: ReadonlyArray<readonly [number, string]> = [
    [0, 'D'], [1, 'Realista contido'], [2, 'Transmissão'], [3, 'Transmissão + anime'],
    [4, 'A'], [5, 'B'], [6, 'C'], [7, 'M'], [8, 'CMF'], [9, 'FP'], [10, 'Q'],
  ];
  const quem = (indice: number): string => EFEITOS[indice]!.sigla ?? EFEITOS[indice]!.titulo;

  it('cada valor de hoje abre o mesmo efeito de sempre, e o índice do V devolve o mesmo valor', () => {
    for (const [valor, esperado] of SALVO) {
      expect(quem(indiceDoValor(valor)), `valor ${valor}`).toBe(esperado);
      expect(valorDoIndice(indiceDoValor(valor)), `volta de ${esperado}`).toBe(valor);
    }
  });

  it('look novo só entra depois dos 11 de hoje: os primeiros efeitos do registro, na ordem do V, seguem sendo estes', () => {
    expect(EFEITOS.length).toBeGreaterThanOrEqual(SALVO.length);
    const ordemDoV = EFEITOS.map((e) => e.sigla ?? e.titulo);
    const ordemSalva = [...SALVO].sort(([a], [b]) => indiceDeValor(a) - indiceDeValor(b)).map(([, q]) => q);
    expect(ordemDoV.slice(0, SALVO.length)).toEqual(ordemSalva);
    for (const e of EFEITOS.slice(SALVO.length)) expect(valorDoIndice(e.indice), e.titulo).toBeGreaterThanOrEqual(SALVO.length); // os novos: valores novos
  });

  /** o índice do V que o valor ocupa hoje (a conta inversa de `valorDoIndice`, escrita à mão para o teste não usar a função que confere) */
  function indiceDeValor(valor: number): number {
    const p = LOOKS.length; // o padrão (D) é a 1ª direção: índice 3
    return valor === 0 ? p : valor <= p ? valor - 1 : valor;
  }
});
