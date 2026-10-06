// claude---(material-peca)
// `material` opcional da roda de metal e da clear wheel: manda no material do contorno daquela peça.
import { describe, expect, it } from 'vitest';
import { contornoDoBey } from '../../src/content/contorno-bey.ts';
import { fatiasDaPeca } from '../../src/content/contorno-peca.ts';
import { esquemaClearWheel, esquemaMetalWheel } from '../../src/content/esquemas.ts';
import type { ContornoGerado } from '../../src/content/formatos-gerados.ts';
import { CILINDROS as C, geometriaCilindro } from './fixtures.ts';

const semContornos = { contornos: new Map<string, ContornoGerado>() };
const hR = 0.015;
const dy = (roda = 0) => (
  { roda: hR - geometriaCilindro(C.mw).yMin + roda, clearWheel: hR + 0.006 - (geometriaCilindro(C.cw).yMin + geometriaCilindro(C.cw).yMax) / 2 }
);
const pecas = (material?: 'metal' | 'plastico' | 'borracha') => ({
  roda: { id: C.mw.id, geo: geometriaCilindro(C.mw), ...(material ? { material } : {}) },
  clearWheel: { id: C.cw.id, geo: geometriaCilindro(C.cw) },
});
const naAltura = (f: ReturnType<typeof contornoDoBey>, y: number) => f.find((x) => x.y0 <= y && y < x.y1)!;

describe('material por peça', () => {
  it('roda de encaixe metal com material plastico gera contorno plástico (cilindro e contorno gerado)', () => {
    const f = contornoDoBey(pecas('plastico'), dy(), semContornos);
    expect(naAltura(f, hR + 0.002).raios[0]).toBeCloseTo(0.023, 12);
    expect(naAltura(f, hR + 0.002).materiais.every((m) => m === 'plastico')).toBe(true);
    const gerado = new Map<string, ContornoGerado>(
      [[C.mw.id, { id: C.mw.id, origem: 't', n: 8, faixas: [{ y0: -0.002, y1: 0.002, raios: new Array<number>(8).fill(0.023) }] }]]
    );
    const g = fatiasDaPeca({ ...pecas('plastico').roda }, 0, 'metal', gerado, 8);
    expect(g.every((x) => x.materiais.every((m) => m === 'plastico'))).toBe(true);
  });

  it('sem o campo o contorno é o de sempre (metal na roda), idêntico campo a campo', () => {
    const sem = contornoDoBey(pecas(), dy(), semContornos);
    const igual = contornoDoBey(pecas('metal'), dy(), semContornos);
    expect(naAltura(sem, hR + 0.002).materiais.every((m) => m === 'metal')).toBe(true);
    expect(igual).toEqual(sem);
  });

  it('o esquema aceita material nas duas rodas, recusa nome inválido', () => {
    const base = { id: 'x', nome: 'X', massa: { si: 0.01, fonte: { tipo: 'medicao', ref: 't' } }, geometria: 'g' };
    for (const e of [esquemaMetalWheel, esquemaClearWheel]) {
      expect(e.safeParse({ ...base, material: 'plastico' }).success).toBe(true);
      expect(e.safeParse(base).success).toBe(true);
      expect(e.safeParse({ ...base, material: 'ouro' }).success).toBe(false);
    }
  });
});
