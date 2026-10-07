// claude---(desempenho-boot)
// O cache de mapas de altura só existe DENTRO de `comCacheDeMapas` (o catálogo compila 157 beys com peças repetidas): lá a mesma erosão e o mesmo perfil
// saem uma vez; fora, cada chamada devolve um mapa novo (nada fica na memória) e o valor é sempre o mesmo.
import { describe, expect, it } from 'vitest';
import { comCacheDeMapas, decodificarPerfil, erodir, mapaDeCilindro } from '../../src/core/assento.ts';
import type { PerfilCodificado } from '../../src/core/assento.ts';

const bytes = (valores: number[]): string => btoa(valores.flatMap((v) => [v & 255, v >> 8]).map((b) => String.fromCharCode(b)).join(''));
const perfil: PerfilCodificado = {
  passoMm: 0.25, i0: 0, j0: 0, nx: 2, nz: 2, baseMm: 0, unidadeMm: 0.5, topo: bytes([4, 5, 6, 65535]), fundo: bytes([1, 2, 3, 65535]),
};

describe('erodir', () => {
  const m = mapaDeCilindro(3, 0, 2, 0.25);

  it('fora do escopo: um mapa novo a cada chamada, com os mesmos valores', () => {
    const a = erodir(m, 1), b = erodir(m, 1);
    expect(b).not.toBe(a);
    expect(Array.from(b.topo)).toEqual(Array.from(a.topo));
    expect(Array.from(b.fundo)).toEqual(Array.from(a.fundo));
  });

  it('dentro do escopo: o mesmo mapa erodido (mesma instância) para o mesmo mapa e k; k diferente ou mapa diferente é outro', () => {
    comCacheDeMapas(() => {
      const a = erodir(m, 1);
      expect(erodir(m, 1)).toBe(a);
      expect(erodir(m, 2)).not.toBe(a);
      expect(erodir(mapaDeCilindro(3, 0, 2, 0.25), 1)).not.toBe(a);
    });
  });

  it('o valor com cache é o mesmo valor sem cache', () => {
    const sem = erodir(m, 1);
    const com = comCacheDeMapas(() => erodir(m, 1));
    expect(Array.from(com.topo)).toEqual(Array.from(sem.topo));
    expect(Array.from(com.fundo)).toEqual(Array.from(sem.fundo));
  });

  it('k = 0 devolve o próprio mapa, com ou sem escopo', () => {
    expect(erodir(m, 0)).toBe(m);
    expect(comCacheDeMapas(() => erodir(m, 0))).toBe(m);
  });

  it('o cache some ao fim do escopo, mesmo se `f` lançar, e escopos aninhados dividem o do de fora', () => {
    let dentro: unknown;
    comCacheDeMapas(() => { dentro = erodir(m, 1); });
    expect(erodir(m, 1)).not.toBe(dentro);
    expect(() => comCacheDeMapas(() => { throw new Error('x'); })).toThrow('x');
    expect(erodir(m, 1)).not.toBe(erodir(m, 1));
    comCacheDeMapas(() => {
      const a = erodir(m, 1);
      comCacheDeMapas(() => expect(erodir(m, 1)).toBe(a));
      expect(erodir(m, 1)).toBe(a);
    });
  });
});

describe('decodificarPerfil', () => {
  it('lê topo e fundo (célula vazia = −∞ e +∞)', () => {
    const p = decodificarPerfil(perfil);
    expect(Array.from(p.topo)).toEqual([2, 2.5, 3, -Infinity]);
    expect(Array.from(p.fundo)).toEqual([0.5, 1, 1.5, Infinity]);
  });

  it('fora do escopo, decodifica de novo; dentro, o mesmo perfil dá o mesmo mapa', () => {
    expect(decodificarPerfil(perfil)).not.toBe(decodificarPerfil(perfil));
    comCacheDeMapas(() => {
      const a = decodificarPerfil(perfil);
      expect(decodificarPerfil(perfil)).toBe(a);
      expect(decodificarPerfil({ ...perfil })).not.toBe(a); // outra instância de perfil
    });
  });
});
