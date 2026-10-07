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
