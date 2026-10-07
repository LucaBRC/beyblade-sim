// claude---(testes-camadas) O contrato dos assets dos testes pesados (exige-assets.ts), a parte pura: pular, rodar, falhar, o que é exigido.
// A prova de ponta a ponta (a variável e um glb que falta deixam o vitest vermelho) é a do exige-assets.pesado.test.ts.
import { describe, it, expect } from 'vitest';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { idsDosBeys } from '../../src/tools/portao/diff.ts';
import { ausentes, ausentesEm, destinoDoAsset, exigir, mensagemFaltam, obrigatoriosDoPacote } from './exige-assets.ts';
import type { Faltas } from './exige-assets.ts';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const politica = createRequire(import.meta.url)('../../electron/politica.cjs') as { recursosObrigatorios: (ids: string[]) => string[] };
const exigida = (...e: string[]): Faltas => ({ exigidas: e, opcionais: [] });
const opcional = (...o: string[]): Faltas => ({ exigidas: [], opcionais: o });

describe('PORTAO_EXIGE_ASSETS: o destino de um teste que precisa de recursos', () => {
  it('nada falta: roda, com ou sem a variável', () => {
    expect(destinoDoAsset({ exigidas: [], opcionais: [] }, false)).toBe('roda');
    expect(destinoDoAsset({ exigidas: [], opcionais: [] }, true)).toBe('roda');
  });

  it('falta algo sem a variável (agente na worktree): pula, como o skipIf de sempre', () => {
    expect(destinoDoAsset(exigida('public/modelos/x.glb'), false)).toBe('pula');
  });

  it('falta um recurso exigido com a variável (o portão rodando os pesados): falha', () => {
    expect(destinoDoAsset(exigida('public/modelos/x.glb'), true)).toBe('falha');
  });

  it('falta só um recurso que o pacote não exige, mesmo com a variável: pula', () => {
    expect(destinoDoAsset(opcional('public/modelos/pecas/fo-x.glb'), true)).toBe('pula');
    expect(destinoDoAsset({ exigidas: ['a'], opcionais: ['b'] }, true)).toBe('falha');
  });

  it('a mensagem de falha lista tudo o que falta e diz quantos', () => {
    const m = mensagemFaltam(['public/modelos/a.glb', 'acervo/b.stl']);
    expect(m).toContain('faltam 2 recurso(s)');
    expect(m).toContain('public/modelos/a.glb');
    expect(m).toContain('acervo/b.stl');
  });

  it('exigir: só lança com a variável e com um exigido faltando; sem a variável o teste que só retornaria continua passando', () => {
    expect(() => exigir(exigida('x'), false)).not.toThrow();
    expect(() => exigir({ exigidas: [], opcionais: [] }, true)).not.toThrow();
    expect(() => exigir(opcional('public/modelos/pecas/x.glb'), true)).not.toThrow();
    expect(() => exigir(exigida('public/modelos/x.glb'), true)).toThrow(/public\/modelos\/x\.glb/);
  });
});

describe('PORTAO_EXIGE_ASSETS: o que é exigido é o que o app:pacote exige', () => {
  const obrigatorios = new Set(['modelos/bey-a.glb', 'sfx/manifesto.json']);
  const existe = join(RAIZ, 'package.json');

  it('ausentes separa: glb de bey e acervo são exigidos; glb de peça e o resto de public/ não', () => {
    const f = ausentesEm(RAIZ, obrigatorios, existe, join(RAIZ, 'public/modelos/bey-a.glb'), join(RAIZ, 'public/modelos/pecas/fo-x.glb'),
      join(RAIZ, 'public/modelos/cenario.glb'), join(RAIZ, 'acervo-que-nao-existe'));
    expect(f.exigidas).toEqual([join(RAIZ, 'public/modelos/bey-a.glb'), join(RAIZ, 'acervo-que-nao-existe')]);
    expect(f.opcionais).toEqual([join(RAIZ, 'public/modelos/pecas/fo-x.glb'), join(RAIZ, 'public/modelos/cenario.glb')]);
    expect(ausentesEm(RAIZ, obrigatorios, existe)).toEqual({ exigidas: [], opcionais: [] });
  });

  it('a lista é a do pacote (recursosObrigatorios do electron/politica.cjs, sem cópia): um glb por bey e o manifesto de sons', () => {
    const ids = idsDosBeys(RAIZ);
    expect(ids.length).toBeGreaterThan(70);
    expect([...obrigatoriosDoPacote()]).toEqual(politica.recursosObrigatorios(ids));
    expect(obrigatoriosDoPacote().has('modelos/storm-pegasus-105rf.glb')).toBe(true);
    expect(obrigatoriosDoPacote().has('sfx/manifesto.json')).toBe(true);
    expect([...obrigatoriosDoPacote()].some((r) => r.includes('/pecas/'))).toBe(false); // a Oficina tem fallback: o pacote não exige os glb de peça
  });

  it('numa raiz sem nada: o glb do Storm Pegasus (o do teste de cabeçalho) é exigido; um glb de peça não; ausentes() usa a raiz do repositório', () => {
    const vazia = join(RAIZ, 'raiz-que-nao-existe');
    const storm = join(vazia, 'public/modelos/storm-pegasus-105rf.glb'), peca = join(vazia, 'public/modelos/pecas/fo-pegasus.glb');
    const f = ausentesEm(vazia, obrigatoriosDoPacote(), storm, peca);
    expect(f.exigidas).toEqual([storm]);
    expect(f.opcionais).toEqual([peca]);
    expect(ausentes(join(RAIZ, 'public/modelos/pecas/glb-de-peca-que-nao-existe.glb'))).toEqual({
      exigidas: [], opcionais: [join(RAIZ, 'public/modelos/pecas/glb-de-peca-que-nao-existe.glb')],
    });
  });
});
