// claude---(modos-malhas)
// O modelo na tela troca pelo modo: o modo com malha própria (geometriaDaRoda, giroDaRoda) tem o glb public/modelos/<bey>--<modo>.glb
// (pipeline/modelos-modos.ts). A visão só pede esse arquivo quando o modo é escolhido; faltou: o glb de fábrica, sem quebrar a rodada.
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { CacheDeGlb, Modelos } from '../../src/tools/visao/modelos-batalha.ts';
import type { FonteDeGlb } from '../../src/tools/visao/modelos-batalha.ts';
import { modeloDoModo, modelosDosLados } from '../../src/tools/visao/modelo-do-modo.ts';
import type { Bey } from '../../src/content/tipos.ts';

function carregadorFalso(faltam: readonly string[] = []) {
  const pedidos: string[] = [];
  const f: FonteDeGlb & { pedidos: string[] } = {
    pedidos,
    loadAsync: (url) => {
      pedidos.push(url);
      if (faltam.includes(url)) return Promise.reject(new Error('404'));
      const g = new THREE.Group(); g.name = url; return Promise.resolve({ scene: g });
    },
  };
  return f;
}

const bey = { id: 'x', modos: [
  { id: 'ataque', nome: 'Ataque' },
  { id: 'ataque-s', nome: 'Ataque · S', ponta: 's' },
  { id: 'ub', nome: 'UB', geometriaDaRoda: 'mw-x-ub' },
  { id: 'giro', nome: 'Giro', giroDaRoda: { valor: Math.PI } },
] } as unknown as Bey;
const dados = { beys: new Map([['x', bey], ['sem', { id: 'sem' } as unknown as Bey]]) };

describe('modeloDoModo: só o modo com malha própria tem glb', () => {
  it('geometriaDaRoda e giroDaRoda dão <bey>--<modo>; padrão, só ponta, modo que não existe e bey sem modos dão null', () => {
    expect(modeloDoModo(dados, 'x', 'ub')).toBe('x--ub');
    expect(modeloDoModo(dados, 'x', 'giro')).toBe('x--giro');
    for (const m of [undefined, null, 'ataque', 'ataque-s', 'nao-existe']) expect(modeloDoModo(dados, 'x', m), String(m)).toBeNull();
    expect(modeloDoModo(dados, 'sem', 'ub')).toBeNull();
    expect(modeloDoModo(dados, 'nao-existe', 'ub')).toBeNull();
  });
  it('modelosDosLados: o modo de cada lado (do K ou do replay) vira o glb dele', () => {
    expect(modelosDosLados(dados, ['x', 'x'], ['ub', undefined])).toEqual(['x--ub', null]);
    expect(modelosDosLados(dados, ['x', 'sem'], [null, 'ub'])).toEqual([null, null]);
    expect(modelosDosLados(dados, ['x', 'x'], undefined)).toEqual([null, null]);
  });
});

describe('Modelos.carregar com o modo', () => {
  it('sem modo (o boot e o padrão) nunca pede um glb de modo', async () => {
    const c = carregadorFalso(), m = new Modelos(null, new CacheDeGlb(c));
    await m.carregar('x'); await m.carregar('x', null);
    expect(c.pedidos).toEqual(['/modelos/x.glb']);
  });
  it('com o modo, pede só o glb do modo; outro Modelos reaproveita o arquivo', async () => {
    const c = carregadorFalso(), cache = new CacheDeGlb(c);
    const o = await new Modelos(null, cache).carregar('x', 'x--ub');
    expect(o?.name).toBe('/modelos/x--ub.glb');
    await new Modelos(null, cache).carregar('x', 'x--ub');
    expect(c.pedidos).toEqual(['/modelos/x--ub.glb']);
  });
  it('o glb do modo faltou: usa o de fábrica, sem o aviso de "uso o contorno", e não pede de novo', async () => {
    const c = carregadorFalso(['/modelos/x--ub.glb']), m = new Modelos(null, new CacheDeGlb(c));
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      expect((await m.carregar('x', 'x--ub'))?.name).toBe('/modelos/x.glb');
      expect((await m.carregar('x', 'x--ub'))?.name).toBe('/modelos/x.glb');
      expect(c.pedidos).toEqual(['/modelos/x--ub.glb', '/modelos/x.glb']);
      expect(aviso).not.toHaveBeenCalled();
    } finally { aviso.mockRestore(); }
  });
});
