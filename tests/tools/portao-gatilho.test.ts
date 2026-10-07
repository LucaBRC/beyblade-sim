// claude---(testes-camadas)
// O gatilho da camada pesada (L2) do portão: puro, com diffs fingidos. O portão roda os pesados quando o diff contra o master toca algo de que eles
// dependem (pipeline, geometrias, contornos, public, electron, configs do vite, package.json, a lista de glb prontos, o que as batalhas e a pilha leem),
// quando os glb de public/modelos (ignorado pelo git) não batem com data/beys ou com o registro da última pesada verde, ou quando não deu para calcular o diff.
import { describe, expect, it } from 'vitest';
import { SEM_PUBLIC, compararGlb, decidirPesados, pesadosBloqueados, relatorioDoGatilho } from '../../src/tools/portao/gatilho.ts';
import type { Fecho, GlbAtual, SituacaoAssets } from '../../src/tools/portao/gatilho.ts';

const decide = (arquivos: string[] | null, extra: { glb?: string[]; tudo?: boolean; fecho?: Fecho } = {}) =>
  decidirPesados({ arquivos, glbEmDesacordo: extra.glb ?? [], tudo: extra.tudo ?? false, fecho: extra.fecho ?? new Map() });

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

describe('gatilho dos testes pesados: o fecho de imports dos pesados (fecho.ts; o fecho real é conferido em portao-fecho.test.ts)', () => {
  const fecho: Fecho = new Map([
    ['src/game/investida.ts', 'tests/sim/arcade-amortecimento.pesado.test.ts'],
    ['src/game/placar.ts', 'tests/sim/arcade-amortecimento.pesado.test.ts'],
    ['src/tools/exemplo/so-o-glb-importa.ts', 'tests/pipeline/modelos-glb.pesado.test.ts'], // claude---(testes-invariantes) nome fictício
  ]);

  it('arquivo que os pesados importam e nenhuma regra de pasta cobre: roda, e o motivo diz quem o importa', () => {
    const d = decide(['docs/a.md', 'src/game/investida.ts'], { fecho });
    expect(d.roda).toBe(true);
    expect(d.motivos).toEqual(['src/game/investida.ts: importado pelos testes pesados (via tests/sim/arcade-amortecimento.pesado.test.ts)']);
  });

  it('arquivo fora do fecho e fora das regras (a interface): pula, e o motivo conta o tamanho do fecho', () => {
    const d = decide(['src/tools/visao/janela-j.ts', 'docs/a.md'], { fecho });
    expect(d.roda).toBe(false);
    expect(d.motivos.join(' ')).toMatch(/nenhum arquivo do diff \(2\) toca o que os pesados importam \(3 arquivos\)/);
  });

  it('muitos arquivos do fecho: lista os 3 primeiros e conta o resto', () => {
    const grande: Fecho = new Map(['a', 'b', 'c', 'd', 'e'].map((n) => [`src/game/${n}.ts`, 'tests/x.pesado.test.ts']));
    const tres = decide(['src/game/a.ts', 'src/game/b.ts', 'src/game/c.ts'], { fecho: grande });
    expect(tres.motivos).toHaveLength(3);
    const cinco = decide([...grande.keys()], { fecho: grande });
    expect(cinco.motivos).toHaveLength(4);
    expect(cinco.motivos[3]).toMatch(/e mais 2 arquivo\(s\) que os testes pesados importam/);
  });

  it('o que uma regra de pasta já cobre não repete o motivo do fecho', () => {
    const d = decide(['src/sim/mundo.ts'], { fecho: new Map([['src/sim/mundo.ts', 'tests/x.pesado.test.ts']]) });
    expect(d.motivos).toHaveLength(1);
    expect(d.motivos[0]).toMatch(/física, regras, núcleo/);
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

describe('gatilho dos testes pesados: o que o portão (e o --explicar) imprimem, e a worktree sem public/modelos', () => {
  const principal: SituacaoAssets = { temPublic: true, presentes: 157, total: 158, pecas: false };
  const worktree: SituacaoAssets = { temPublic: false, presentes: 0, total: 158, pecas: false };
  const roda = decide(['src/sim/mundo.ts']), pula = decide(['docs/a.md']);

  it('a primeira linha diz RODAM ou pulados, e cada motivo vem em seguida', () => {
    const r = relatorioDoGatilho(roda, principal);
    expect(r[0]).toBe('pesados: RODAM');
    expect(r[1]).toMatch(/^ {2}- src\/sim\/mundo\.ts/);
    expect(relatorioDoGatilho(pula, principal)[0]).toBe('pesados: pulados');
  });

  it('sem public/modelos (worktree): diz que os pesados exigem o checkout principal, sem contar glb em desacordo', () => {
    for (const d of [roda, pula]) expect(relatorioDoGatilho(d, worktree).join('\n')).toContain(SEM_PUBLIC);
    expect(SEM_PUBLIC).toBe('sem public/modelos: os pesados exigem o checkout principal');
    expect(relatorioDoGatilho(roda, worktree).join('\n')).not.toMatch(/recursos que o pacote exige/);
    expect(decide(['docs/a.md'], { glb: [] }).roda).toBe(false); // o desacordo de glb vem do compararGlb, que sem a pasta devolve []
  });

  it('com public/modelos: diz quantos recursos do pacote existem e que a pasta de peças (fora do pacote) falta', () => {
    const r = relatorioDoGatilho(pula, principal).join('\n');
    expect(r).toContain('recursos que o pacote exige em public/: 157/158 (com PORTAO_EXIGE_ASSETS=1, a falta falha)');
    expect(r).toContain('public/modelos/pecas ausente');
    const completo = relatorioDoGatilho(pula, { temPublic: true, presentes: 158, total: 158, pecas: true }).join('\n');
    expect(completo).toContain('158/158');
    expect(completo).not.toMatch(/pecas ausente|PORTAO_EXIGE_ASSETS/);
  });

  it('os pesados só ficam bloqueados quando o gatilho manda rodar e a pasta não existe', () => {
    expect(pesadosBloqueados(roda, worktree)).toBe(true);
    expect(pesadosBloqueados(pula, worktree)).toBe(false);
    expect(pesadosBloqueados(roda, principal)).toBe(false);
    expect(pesadosBloqueados(decide([], { tudo: true }), worktree)).toBe(true);
  });
});
