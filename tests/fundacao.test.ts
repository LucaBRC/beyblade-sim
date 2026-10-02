// claude---(fundacao)
import { describe, it, expect } from 'vitest';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { saudacao } from './fundacao-apoio.ts';

describe('fundação', () => {
  it('o vitest roda TypeScript com import .ts', () => {
    expect(saudacao('vitest')).toBe('ok, vitest');
  });
  it('import.meta.glob funciona (o content usa no navegador)', () => {
    const modulos = import.meta.glob('./fundacao-apoio.ts', { eager: true });
    expect(Object.keys(modulos)).toEqual(['./fundacao-apoio.ts']);
  });
  it('import dinâmico por pathToFileURL funciona (o carregador de dados do Node usa)', async () => {
    const caminho = fileURLToPath(new URL('./fundacao-apoio.ts', import.meta.url));
    const m = (await import(pathToFileURL(caminho).href)) as { saudacao: (n: string) => string };
    expect(m.saudacao('import')).toBe('ok, import');
  });
});
