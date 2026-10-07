// claude---(portao-parecer)
// Regra do dono: commit que muda tests/ precisa de parecer de crítico citando o hash (8 caracteres) num rascunhos/relatorios/critica-*.md. O portão
// (L1) lista os commits que tocam tests/ desde a última marca de portão verde (.portao/verde.json) e reprova citando os que não têm parecer; o
// commit de merge conta pelos commits da trilha (git log --no-merges). Parte pura com dados fingidos; a de git num repositório temporário.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { commitsQueTocamTestes, conferirPareceres, gravarMarca, lerMarca, lerPareceres, semParecer } from '../../src/tools/portao/parecer.ts';

const A = { hash: 'aaaaaaaa11112222333344445555666677778888', assunto: 'muda teste A' };
const B = { hash: 'bbbbbbbb11112222333344445555666677778888', assunto: 'muda teste B' };

describe('semParecer (puro)', () => {
  it('o commit citado pelos 8 primeiros caracteres num parecer passa; o outro falta', () => {
    expect(semParecer([A, B], ['Lâmina: OK no aaaaaaaa, sem pedido'])).toEqual([B]);
  });
  it('hash inteiro e maiúsculas também valem; 7 caracteres não', () => {
    expect(semParecer([A], [`ok ${A.hash.toUpperCase()}`])).toEqual([]);
    expect(semParecer([A], ['ok aaaaaaa '])).toEqual([A]);
  });
  it('sem parecer nenhum, faltam todos; sem commit, nada falta', () => {
    expect(semParecer([A, B], [])).toEqual([A, B]);
    expect(semParecer([], ['qualquer'])).toEqual([]);
  });
});

const pastas: string[] = [];
afterEach(() => { for (const p of pastas.splice(0)) rmSync(p, { recursive: true, force: true }); });
const tmp = (prefixo: string): string => { const p = mkdtempSync(join(tmpdir(), prefixo)); pastas.push(p); return p; };

/** repositório git temporário; `commit` escreve o arquivo e devolve o hash */
function repo(): { dir: string; git: (...a: string[]) => string; commit: (arq: string, msg: string) => string } {
  const dir = tmp('parecer-repo-');
  const git = (...a: string[]): string =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { cwd: dir, encoding: 'utf8' }).trim();
  git('init', '-q', '-b', 'master');
  const commit = (arq: string, msg: string): string => {
    mkdirSync(join(dir, arq, '..'), { recursive: true });
    writeFileSync(join(dir, arq), `${msg}\n`);
    git('add', '-A'); git('commit', '-q', '-m', msg);
    return git('rev-parse', 'HEAD');
  };
  return { dir, git, commit };
}

describe('commits que tocam tests/ (git de verdade, repositório temporário)', () => {
  it('desde a marca: só os que mexem em tests/, e o merge conta pelos commits da trilha', () => {
    const r = repo();
    const marca = r.commit('src/a.ts', 'base');
    r.commit('src/b.ts', 'só código');
    const t1 = r.commit('tests/a.test.ts', 'teste no master');
    r.git('checkout', '-q', '-b', 'trilha/x');
    const t2 = r.commit('tests/b.test.ts', 'teste na trilha');
    r.git('checkout', '-q', 'master');
    r.commit('src/c.ts', 'código no master');
    // o master também muda tests/ depois da separação: o tests/ do merge difere dos dois pais, e sem --no-merges o merge entraria na lista
    const t3 = r.commit('tests/c.test.ts', 'outro teste no master');
    r.git('merge', '-q', '--no-ff', '-m', 'merge: x', 'trilha/x');
    const achados = commitsQueTocamTestes(r.dir, marca).map((c) => c.hash).sort();
    expect(achados).toEqual([t1, t2, t3].sort());
  });

  it('conferirPareceres reprova citando o commit sem parecer, e passa quando o parecer cita o hash', () => {
    const r = repo();
    const marca = r.commit('src/a.ts', 'base');
    const t = r.commit('tests/a.test.ts', 'muda o teste');
    gravarMarca(r.dir, marca);
    expect(lerMarca(r.dir)).toBe(marca);
    const pareceres = tmp('pareceres-');
    const sem = conferirPareceres(r.dir, pareceres);
    expect(sem.ok).toBe(false);
    expect(sem.faltam.map((c) => c.hash)).toEqual([t]);
    expect(sem.detalhe).toContain(t.slice(0, 8));
    writeFileSync(join(pareceres, 'critica-x.md'), `Lâmina: OK no ${t.slice(0, 8)}\n`);
    writeFileSync(join(pareceres, 'outro.md'), 'não é parecer');
    expect(lerPareceres(pareceres)).toHaveLength(1);
    expect(conferirPareceres(r.dir, pareceres)).toMatchObject({ ok: true, faltam: [] });
  });

  it('sem marca, o ponto de partida é o merge-base com o master (no master, nada a conferir) e o detalhe diz isso', () => {
    const r = repo();
    r.commit('tests/a.test.ts', 'teste antigo');
    const c = conferirPareceres(r.dir, tmp('pareceres-'));
    expect(c).toMatchObject({ ok: true, faltam: [] });
    expect(c.detalhe).toMatch(/sem marca/);
  });

  it('pasta de pareceres que não existe: nenhum parecer (reprova o commit de teste)', () => {
    const r = repo();
    const marca = r.commit('src/a.ts', 'base');
    r.commit('tests/a.test.ts', 'muda o teste');
    gravarMarca(r.dir, marca);
    expect(conferirPareceres(r.dir, join(r.dir, 'nao-existe')).ok).toBe(false);
  });
});
