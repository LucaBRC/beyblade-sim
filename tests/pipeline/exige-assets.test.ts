// claude---(testes-camadas) O contrato dos assets dos testes pesados (exige-assets.ts), a parte pura: pular, rodar ou falhar, e o que a falha diz.
// A prova de ponta a ponta (a variável e um glb que falta deixam o vitest vermelho) é a do exige-assets.pesado.test.ts.
import { describe, it, expect } from 'vitest';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ausentes, destinoDoAsset, exigir, mensagemFaltam } from './exige-assets.ts';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));

describe('PORTAO_EXIGE_ASSETS: o destino de um teste que precisa de recursos', () => {
  it('nada falta: roda, com ou sem a variável', () => {
    expect(destinoDoAsset([], false)).toBe('roda');
    expect(destinoDoAsset([], true)).toBe('roda');
  });

  it('falta algo sem a variável (agente na worktree): pula, como o skipIf de sempre', () => {
    expect(destinoDoAsset(['public/modelos/x.glb'], false)).toBe('pula');
  });

  it('falta algo com a variável (o portão rodando os pesados): falha', () => {
    expect(destinoDoAsset(['public/modelos/x.glb'], true)).toBe('falha');
  });

  it('a mensagem de falha lista tudo o que falta e diz quantos', () => {
    const m = mensagemFaltam(['public/modelos/a.glb', 'acervo/b.stl']);
    expect(m).toContain('faltam 2 recurso(s)');
    expect(m).toContain('public/modelos/a.glb');
    expect(m).toContain('acervo/b.stl');
  });

  it('exigir: só lança com a variável e com falta; sem a variável o teste que só retornaria continua passando', () => {
    expect(() => exigir(['x'], false)).not.toThrow();
    expect(() => exigir([], true)).not.toThrow();
    expect(() => exigir(['public/modelos/x.glb'], true)).toThrow(/public\/modelos\/x\.glb/);
  });

  it('ausentes devolve só os caminhos que não existem', () => {
    const existe = join(RAIZ, 'package.json'), falta = join(RAIZ, 'public/modelos/nao-existe.glb');
    expect(ausentes(existe, falta)).toEqual([falta]);
    expect(ausentes(existe)).toEqual([]);
  });
});
