// claude---(portao-parecer)
// Regressão das 4 burlas que o Crivo provou na rodada 1 (critica-portao-parecer.md; molde: rascunhos/crivo-parecer-burla.ts), com git de verdade num
// repositório temporário: cada uma dava ok: true e agora reprova. Mais a equivalência por patch-id (o rebase com o mesmo patch herda o parecer; com
// patch diferente, não) e a marca forjada fora da história do HEAD.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { conferirPareceres, gravarMarca } from '../../src/tools/portao/parecer.ts';
import { limpar, linhaOk, repo, tmp } from './portao-parecer/repo.ts';

afterEach(limpar);

/** o repositório com o teste de base e a marca nele; a pasta de pareceres vazia */
function comBase() {
  const r = repo(), pareceres = tmp('pareceres-');
  const base = r.commit('tests/a.test.ts', 'base', 'expect(1).toBe(1)\n');
  gravarMarca(r.dir, base);
  return { r, pareceres, base, parecer: (texto: string) => writeFileSync(join(pareceres, 'critica-x.md'), texto) };
}

describe('as burlas do Crivo (rodada 1) reprovam', () => {
  it('(1) merge que muda o teste por dentro (a trilha não toca tests/; o merge, sim): reprova citando o merge', () => {
    const { r, pareceres } = comBase();
    r.git('checkout', '-q', '-b', 'trilha'); r.commit('src/x.ts', 'trilha: só código');
    r.git('checkout', '-q', 'master'); r.commit('src/y.ts', 'master: só código');
    r.git('merge', '-q', '--no-ff', '--no-commit', 'trilha');
    r.por('tests/a.test.ts', 'expect(1).toBe(2) // afrouxado no merge\n');
    r.git('add', '-A'); r.git('commit', '-q', '-m', 'merge: trilha');
    const c = conferirPareceres(r.dir, pareceres);
    expect(c.ok).toBe(false);
    expect(c.faltam.map((x) => x.hash)).toEqual([r.git('rev-parse', 'HEAD')]);
  });

  it('(1b) o merge limpo não entra (conta pelos commits da trilha)', () => {
    const { r, pareceres, parecer } = comBase();
    r.git('checkout', '-q', '-b', 'trilha'); const t = r.commit('tests/b.test.ts', 'teste na trilha');
    r.git('checkout', '-q', 'master'); r.commit('src/y.ts', 'master: só código');
    r.git('merge', '-q', '--no-ff', '-m', 'merge: trilha', 'trilha');
    parecer(linhaOk(t));
    expect(conferirPareceres(r.dir, pareceres)).toMatchObject({ ok: true, faltam: [] });
  });

  it('(2) teste afrouxado fora de tests/ (vite.config.ts com exclude): reprova', () => {
    const { r, pareceres } = comBase();
    r.commit('vite.config.ts', 'config: exclui o teste', "test: { exclude: ['tests/a.test.ts'] }\n");
    expect(conferirPareceres(r.dir, pareceres).ok).toBe(false);
  });

  it('(3) parecer que cita o hash para REPROVAR, ou só como base: reprova', () => {
    const { r, pareceres, parecer } = comBase();
    const t = r.commit('tests/a.test.ts', 'muda o teste', 'expect(1).toBe(3)\n');
    parecer(`| 1 | ${t.slice(0, 8)} | REPROVA: forja |\n`);
    expect(conferirPareceres(r.dir, pareceres).ok).toBe(false);
    parecer(`OK, rodei sobre \`${t.slice(0, 8)}\`\n| 1 | \`1234abcd\` (sobre ${t.slice(0, 8)}) | REPROVA |\n`);
    expect(conferirPareceres(r.dir, pareceres).ok).toBe(false);
  });

  it('(4) sem marca, no master: reprova (falha fechado) e manda gravar a base com --marcar', () => {
    const { r, pareceres } = comBase();
    r.commit('tests/a.test.ts', 'muda o teste', 'expect(1).toBe(3)\n');
    rmSync(join(r.dir, '.portao'), { recursive: true, force: true });
    const c = conferirPareceres(r.dir, pareceres);
    expect(c.ok).toBe(false);
    expect(c.detalhe).toMatch(/sem marca.*--marcar/);
  });

  it('(4b) marca forjada fora da história do HEAD: reprova', () => {
    const { r, pareceres } = comBase();
    r.git('checkout', '-q', '-b', 'fora'); const fora = r.commit('src/f.ts', 'fora');
    r.git('checkout', '-q', 'master');
    mkdirSync(join(r.dir, '.portao'), { recursive: true });
    writeFileSync(join(r.dir, '.portao/verde.json'), JSON.stringify({ commit: fora, quando: 'forjada' }));
    const c = conferirPareceres(r.dir, pareceres);
    expect(c.ok).toBe(false);
    expect(c.detalhe).toMatch(/não é ancestral/);
  });
});

describe('rebase: o patch-id estável herda o parecer', () => {
  /** o commit de teste aprovado numa trilha, e o mesmo rebaseado sobre um master que andou (com ou sem conflito no teste) */
  function rebaseado(mudaOPatch: boolean) {
    const { r, pareceres, parecer } = comBase();
    r.git('checkout', '-q', '-b', 'trilha');
    const antes = r.commit('tests/b.test.ts', 'teste na trilha', 'expect(2).toBe(2)\n');
    parecer(linhaOk(antes));
    r.git('checkout', '-q', 'master'); r.commit('src/y.ts', 'master: só código');
    r.git('checkout', '-q', 'trilha'); r.git('rebase', '-q', 'master');
    if (mudaOPatch) { r.por('tests/b.test.ts', 'expect(2).toBe(3)\n'); r.git('commit', '-q', '-a', '--amend', '--no-edit'); }
    const depois = r.git('rev-parse', 'HEAD');
    expect(depois).not.toBe(antes);
    return conferirPareceres(r.dir, pareceres);
  }
  it('mesmo patch, hash novo: aprovado', () => { expect(rebaseado(false)).toMatchObject({ ok: true, faltam: [] }); });
  it('patch mudado no rebase: pede parecer novo', () => { expect(rebaseado(true).ok).toBe(false); });
});
