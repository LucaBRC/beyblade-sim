// claude---(trilha-listar)
// `npm run trilha -- listar`: a parte que decide (parsear o git, contar sujos fora de _rascunho/, classificar, resumir) é pura.
import { describe, expect, it } from 'vitest';
import { contarSujos, formatar, idadeEmDias, parsearWorktrees, resumir, type Linha } from '../../src/tools/trilha/listar.ts';

const PORCELAIN = [
  'worktree D:/beyblade/sim', 'HEAD aaaa111', 'branch refs/heads/master', '',
  'worktree D:/beyblade/wt/j-dom', 'HEAD bbbb222', 'branch refs/heads/trilha/j-dom', '',
  'worktree D:/beyblade/sim/tmp/merge-inv', 'HEAD cccc333', 'detached', '',
  'worktree D:/beyblade/wt/sumiu', 'HEAD dddd444', 'branch refs/heads/trilha/sumiu', 'prunable gitdir file points to non-existent location', '',
].join('\n');

describe('parsearWorktrees: a saída de `git worktree list --porcelain`', () => {
  const ws = parsearWorktrees(PORCELAIN);
  it('uma entrada por worktree, com caminho, hash e branch sem o refs/heads/', () => {
    expect(ws).toHaveLength(4);
    expect(ws[1]).toEqual({ pasta: 'D:/beyblade/wt/j-dom', hash: 'bbbb222', ramo: 'trilha/j-dom', ausente: false });
  });
  it('destacada não tem branch', () => expect(ws[2]!.ramo).toBeNull());
  it('prunable (pasta que sumiu) vira ausente', () => expect(ws.map((w) => w.ausente)).toEqual([false, false, false, true]));
  it('aceita CRLF e a bare (que fica de fora)', () => {
    expect(parsearWorktrees('worktree D:/r\r\nbare\r\n\r\nworktree D:/x\r\nHEAD h1\r\nbranch refs/heads/b\r\n')).toEqual([
      { pasta: 'D:/x', hash: 'h1', ramo: 'b', ausente: false },
    ]);
  });
});

describe('contarSujos: arquivos sujos fora de _rascunho/', () => {
  it('limpa = 0', () => expect(contarSujos('')).toBe(0));
  it('conta modificado, novo, apagado e renomeado', () => {
    expect(contarSujos(' M src/a.ts\n?? src/b.ts\n D src/c.ts\nR  d.ts -> e.ts\nA  f.ts\n')).toBe(5);
  });
  it('o _rascunho/ não conta (nem os arquivos dentro dele)', () => {
    expect(contarSujos('?? _rascunho/\n?? _rascunho/x/y.md\n M src/a.ts\n')).toBe(1);
  });
  it('só o _rascunho/ da raiz é isento: uma pasta com esse nome mais fundo conta', () => {
    expect(contarSujos('?? src/_rascunho/\n?? _rascunho-velho/\n')).toBe(2);
  });
  it('caminho entre aspas (espaço ou acento) e CRLF', () => {
    expect(contarSujos('?? "_rascunho/com espaço.md"\r\n?? "docs/ação.md"\r\n')).toBe(1);
  });
});

describe('idadeEmDias', () => {
  it('dias inteiros desde o último commit; nunca negativo', () => {
    expect(idadeEmDias(1_000_000, 1_000_000 + 3 * 86400 + 50)).toBe(3);
    expect(idadeEmDias(1_000_000, 1_000_000 + 86399)).toBe(0);
    expect(idadeEmDias(1_000_100, 1_000_000)).toBe(0);
  });
});

const base: Linha = { pasta: 'D:/w/a', hash: 'h', ramo: 'trilha/a', ausente: false, mergeada: true, sujos: 0, rascunho: false, idade: 2, principal: false };

describe('resumir: total, mergeadas e limpas (candidatas ao fim), sujas, destacadas', () => {
  const linhas: Linha[] = [
    { ...base, pasta: 'D:/sim', ramo: 'master', principal: true },
    { ...base, pasta: 'D:/w/limpa-mergeada' },
    { ...base, pasta: 'D:/w/suja-mergeada', sujos: 3 },
    { ...base, pasta: 'D:/w/viva', mergeada: false },
    { ...base, pasta: 'D:/w/viva-suja', mergeada: false, sujos: 1 },
    { ...base, pasta: 'D:/w/rev', ramo: null },
    { ...base, pasta: 'D:/w/rev-nao-mergeada', ramo: null, mergeada: false },
    { ...base, pasta: 'D:/w/sumiu', ausente: true, mergeada: null, idade: null },
  ];
  it('conta cada grupo; a principal e a ausente nunca são candidatas', () => {
    expect(resumir(linhas)).toEqual({ total: 8, candidatas: ['D:/w/limpa-mergeada', 'D:/w/rev'], sujas: 2, destacadas: 2, ausentes: 1 });
  });
  it('sem nada para limpar, a lista de candidatas é vazia', () => expect(resumir([base, { ...base, sujos: 1 }]).candidatas).toEqual(['D:/w/a']));
});

describe('formatar: uma linha por worktree, colunas alinhadas, e o resumo no fim', () => {
  const linhas: Linha[] = [
    { ...base, pasta: 'D:/sim', ramo: 'master', principal: true },
    { ...base, pasta: 'D:/wt/curta', sujos: 2, rascunho: true, idade: 0 },
    { ...base, pasta: 'D:/wt/destacada', ramo: null, mergeada: false, hash: '0123456789abcdef', idade: 11 },
    { ...base, pasta: 'D:/wt/sumiu', ausente: true, mergeada: null, idade: null },
  ];
  const texto = formatar(linhas).split('\n');
  it('cada linha traz branch (ou detached <hash>), mergeada, sujos, rascunho e idade', () => {
    expect(texto[1]).toMatch(/D:\/wt\/curta\s+trilha\/a\s+mergeada\s+sujos 2\s+_rascunho sim\s+0 d$/);
    expect(texto[2]).toMatch(/D:\/wt\/destacada\s+detached 0123456\s+não mergeada\s+sujos 0\s+_rascunho não\s+11 d$/);
    expect(texto[3]).toMatch(/D:\/wt\/sumiu\s+pasta ausente \(git worktree prune\)$/);
  });
  it('as colunas começam no mesmo ponto', () => {
    const col = (l: string) => l.indexOf('trilha/a') >= 0 ? l.indexOf('trilha/a') : l.indexOf('detached');
    expect(col(texto[1]!)).toBe(col(texto[2]!));
  });
  it('o resumo diz total, candidatas ao fim, sujas e destacadas e não manda remover nada', () => {
    const fim = texto.slice(texto.indexOf('') + 1).join('\n');
    expect(fim).toMatch(/total 4/);
    expect(fim).toMatch(/mergeadas e limpas \(candidatas ao fim\): 0/);
    expect(fim).toMatch(/sujas: 1/);
    expect(fim).toMatch(/destacadas: 1/);
    expect(fim).toMatch(/ausentes: 1/);
  });
  it('lista os nomes das candidatas ao fim, para colar no comando', () => {
    const t = formatar([{ ...base, pasta: 'D:/wt/velha', ramo: 'trilha/velha' }]);
    expect(t).toMatch(/candidatas ao fim\): 1/);
    expect(t).toMatch(/npm run trilha -- fim velha/);
  });
});
