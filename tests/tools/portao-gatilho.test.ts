// claude---(testes-camadas)
// O gatilho da camada pesada (L2) do portão: puro, com diffs fingidos. O portão roda os pesados quando o diff contra o master toca algo de que eles
// dependem (pipeline, geometrias, contornos, public, electron, configs do vite, package.json, a lista de glb prontos, o que as batalhas e a pilha leem),
// quando os glb de public/modelos (ignorado pelo git) não batem com data/beys ou com o registro da última pesada verde, ou quando não deu para calcular o diff.
import { describe, expect, it } from 'vitest';
import { compararGlb, decidirPesados } from '../../src/tools/portao/gatilho.ts';
import type { GlbAtual } from '../../src/tools/portao/gatilho.ts';

const decide = (arquivos: string[] | null, extra: { glb?: string[]; tudo?: boolean } = {}) =>
  decidirPesados({ arquivos, glbEmDesacordo: extra.glb ?? [], tudo: extra.tudo ?? false });

describe('gatilho dos testes pesados: o diff', () => {
  it('diff vazio: pula, e diz por quê', () => {
    const d = decide([]);
    expect(d.roda).toBe(false);
    expect(d.motivos.join(' ')).toMatch(/nenhum arquivo/);
  });

  it('mudança só de interface, diagnóstico, teste comum e docs: pula', () => {
    const d = decide([
      'src/tools/visao/janela-j.ts', 'src/tools/diag/ponta-cs/composta.ts', 'tests/tools/painel-b.test.ts', 'docs/parametros.md', 'tests/sim/macio.test.ts',
    ]);
    expect(d.roda).toBe(false);
  });

  it('não deu para calcular o diff: roda', () => {
    const d = decide(null);
    expect(d.roda).toBe(true);
    expect(d.motivos.join(' ')).toMatch(/diff/);
  });

  for (const arquivo of [
    'pipeline/contorno.ts', 'pipeline/modelos-prontos.ts', 'data/geometria/mw-gravity.ts', 'data/contornos/mw-gravity.ts',
    'public/modelos/storm-pegasus-105rf.glb',
    'electron/main.cjs', 'vite.config.ts', 'vite.pesados.config.ts', 'vite.fidelidade.config.ts', 'package.json', 'package-lock.json', 'tsconfig.json',
    'data/beys/storm-pegasus-105rf.ts', 'data/parts/tips/cs.ts', 'data/tuning/arcade.ts', 'src/sim/mundo.ts', 'src/regras/arcade.ts', 'src/core/assento.ts',
    'src/content/pilha-bey.ts', 'src/tools/visao/batalha.ts', 'src/tools/portao/gatilho.ts', 'tests/pipeline/contorno.pesado.test.ts',
    'tests/sim/arcade-amortecimento.pesado.test.ts',
  ]) {
    it(`${arquivo}: roda`, () => {
      const d = decide(['docs/a.md', arquivo]);
      expect(d.roda).toBe(true);
      expect(d.motivos.some((m) => m.includes(arquivo)), d.motivos.join(' | ')).toBe(true);
    });
  }

  it('caminho do Windows (barra invertida) vale igual', () => {
    expect(decide(['data\\geometria\\a.ts']).roda).toBe(true);
  });

  it('--tudo roda sempre, mesmo com o diff vazio', () => {
    const d = decide([], { tudo: true });
    expect(d.roda).toBe(true);
    expect(d.motivos.join(' ')).toMatch(/--tudo/);
  });

  it('glb em desacordo roda, e os motivos listam o glb e cada regra uma vez', () => {
    const d = decide(['docs/a.md'], { glb: ['faltam 2 glb'] });
    expect(d.roda).toBe(true);
    expect(d.motivos.join(' ')).toMatch(/faltam 2 glb/);
    const dois = decide(['pipeline/a.ts', 'pipeline/b.ts']);
    expect(dois.motivos.filter((m) => m.startsWith('pipeline/'))).toHaveLength(1);
  });
});

describe('gatilho dos testes pesados: os glb de public/modelos (ignorado pelo git: o conteúdo, não o diff)', () => {
  const ok = (hash: string): GlbAtual => ({ valido: true, hash });
  const ids = ['a', 'b'];

  it('sem a pasta public/modelos nesta máquina: nada a comparar', () => {
    expect(compararGlb(ids, null, null)).toEqual([]);
  });

  it('todo glb presente, válido e igual ao registro da última pesada verde: em acordo', () => {
    const atual = new Map([['a', ok('1')], ['b', ok('2')]]);
    expect(compararGlb(ids, atual, { a: '1', b: '2' })).toEqual([]);
  });

  it('bey sem glb, glb inválido, glb trocado e sem registro: cada um é um desacordo', () => {
    expect(compararGlb(ids, new Map([['a', ok('1')]]), { a: '1', b: '2' }).join(' ')).toMatch(/sem glb.*b/);
    expect(compararGlb(ids, new Map([['a', ok('1')], ['b', { valido: false, hash: '2' }]]), { a: '1', b: '2' }).join(' ')).toMatch(/inválido.*b/);
    expect(compararGlb(ids, new Map([['a', ok('1')], ['b', ok('9')]]), { a: '1', b: '2' }).join(' ')).toMatch(/mudou.*b/);
    expect(compararGlb(ids, new Map([['a', ok('1')], ['b', ok('2')]]), null).join(' ')).toMatch(/registro/);
  });

  it('glb de um bey que saiu de data/beys não conta; glb novo sem registro conta', () => {
    const atual = new Map([['a', ok('1')], ['b', ok('2')], ['velho', ok('3')]]);
    expect(compararGlb(ids, atual, { a: '1', b: '2' })).toEqual([]);
    expect(compararGlb(['a', 'b', 'c'], new Map([...atual, ['c', ok('4')]]), { a: '1', b: '2' }).join(' ')).toMatch(/mudou.*c/);
  });
});
