// claude---(trilha-listar)
// Integração do `trilha listar` e do `trilha fim` num repositório git temporário (os.tmpdir): cria worktrees pelo próprio CLI, suja,
// lista e encerra. Nenhuma worktree real é tocada; o repositório de teste tem o seu master, o seu node_modules e o seu .gitignore.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { coletar, formatar, resumir } from '../../src/tools/trilha/listar.ts';

const CLI = join(fileURLToPath(new URL('../../', import.meta.url)), 'src', 'tools', 'trilha', 'trilha.ts');
let raiz: string, sim: string;
const git = (cwd: string, ...args: string[]): string => execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8' }).trim();
const trilha = (...args: string[]) => spawnSync(process.execPath, [CLI, ...args], { cwd: sim, encoding: 'utf8' });
const wt = (n: string): string => join(raiz, 'wt', n);
const escrever = (arq: string, txt: string): void => { mkdirSync(join(arq, '..'), { recursive: true }); writeFileSync(arq, txt); };
const doNome = (linhas: ReturnType<typeof coletar>, n: string) => linhas.find((l) => resolve(l.pasta) === wt(n))!;

beforeAll(() => {
  raiz = realpathSync(mkdtempSync(join(tmpdir(), 'trilha-integracao-')));
  sim = join(raiz, 'sim');
  mkdirSync(join(sim, 'node_modules'), { recursive: true });
  writeFileSync(join(sim, 'node_modules', 'pacote.txt'), 'x');
  git(raiz, 'init', '-b', 'master', sim);
  for (const [k, v] of [['user.name', 'teste'], ['user.email', 'teste@example.invalid'], ['commit.gpgsign', 'false']]) git(sim, 'config', k!, v!);
  writeFileSync(join(sim, '.gitignore'), 'node_modules\n');
  writeFileSync(join(sim, 'a.txt'), 'um\n');
  git(sim, 'add', '.');
  git(sim, 'commit', '-m', 'inicio');
  for (const n of ['mergeada', 'viva', 'suja', 'so-rascunho']) {
    const r = trilha('nova', n);
    if (r.status !== 0) throw new Error(`trilha nova ${n}: ${r.stderr}`);
  }
  writeFileSync(join(wt('viva'), 'b.txt'), 'dois\n'); // a viva tem commit que o master não tem
  git(wt('viva'), 'add', '.');
  git(wt('viva'), 'commit', '-m', 'trabalho');
  writeFileSync(join(wt('suja'), 'a.txt'), 'mudou\n'); // suja: 1 modificado + 1 novo fora do rascunho
  writeFileSync(join(wt('suja'), 'novo.txt'), 'x\n');
  escrever(join(wt('suja'), '_rascunho', 'nota.md'), 'n');
  escrever(join(wt('so-rascunho'), '_rascunho', 'sub', 'dado.md'), 'dado');
  git(sim, 'worktree', 'add', '--detach', join(raiz, 'wt', 'solta'), 'master');
}, 120_000);

afterAll(() => { rmSync(raiz, { recursive: true, force: true }); });

describe('trilha listar (só lê)', () => {
  it('uma linha por worktree: principal, mergeada, viva, suja, só-rascunho e a destacada', () => {
    const l = coletar(sim);
    expect(l).toHaveLength(6);
    expect(l.filter((x) => x.principal).map((x) => x.ramo)).toEqual(['master']);
    expect(doNome(l, 'solta').ramo).toBeNull();
  });
  it('mergeada? pelo ancestral do master: a que não tem commit novo sim, a viva não', () => {
    const l = coletar(sim);
    expect(doNome(l, 'mergeada').mergeada).toBe(true);
    expect(doNome(l, 'viva').mergeada).toBe(false);
    expect(doNome(l, 'solta').mergeada).toBe(true);
  });
  it('sujos fora do _rascunho/ e a presença do _rascunho/', () => {
    const l = coletar(sim);
    expect(doNome(l, 'suja')).toMatchObject({ sujos: 2, rascunho: true });
    expect(doNome(l, 'so-rascunho')).toMatchObject({ sujos: 0, rascunho: true });
    expect(doNome(l, 'mergeada')).toMatchObject({ sujos: 0, rascunho: false, idade: 0 });
  });
  it('o resumo: candidatas ao fim são as mergeadas e limpas (a suja, a viva e a principal ficam de fora)', () => {
    const r = resumir(coletar(sim));
    expect(r.total).toBe(6);
    expect(r.candidatas.map((p) => resolve(p)).sort()).toEqual([wt('mergeada'), wt('so-rascunho'), wt('solta')].sort());
    expect(r.sujas).toBe(1);
    expect(r.destacadas).toBe(1);
  });
  it('pelo CLI: imprime as linhas e o resumo, e não remove nem muda nada', () => {
    const antes = git(sim, 'worktree', 'list');
    const r = trilha('listar');
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/detached/);
    expect(r.stdout).toMatch(/sujos 2\s+_rascunho sim/);
    expect(r.stdout).toMatch(/total 6/);
    expect(git(sim, 'worktree', 'list')).toBe(antes);
    expect(readFileSync(join(wt('suja'), '_rascunho', 'nota.md'), 'utf8')).toBe('n');
  });
  it('formatar devolve o mesmo texto que o CLI imprime', () => {
    expect(trilha('listar').stdout.trim()).toBe(formatar(coletar(sim)).trim());
  });
});

describe('trilha fim move o _rascunho/ antes de remover a worktree', () => {
  it('só o _rascunho/ sujo: move para rascunhos/<trilha>/_rascunho, remove a worktree e a branch', () => {
    const r = trilha('fim', 'so-rascunho');
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toMatch(/rascunho movido/);
    expect(readFileSync(join(raiz, 'rascunhos', 'so-rascunho', '_rascunho', 'sub', 'dado.md'), 'utf8')).toBe('dado');
    expect(existsSync(wt('so-rascunho'))).toBe(false);
    expect(git(sim, 'branch', '--list', 'trilha/so-rascunho')).toBe('');
    expect(lstatSync(join(sim, 'node_modules')).isDirectory()).toBe(true); // o node_modules principal intacto
    expect(readFileSync(join(sim, 'node_modules', 'pacote.txt'), 'utf8')).toBe('x');
  });
  it('outro arquivo sujo continua barrando o fim: nada é movido nem removido', () => {
    const r = trilha('fim', 'suja');
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/2 arquivo\(s\) sujo\(s\)/);
    expect(existsSync(join(wt('suja'), '_rascunho', 'nota.md'))).toBe(true);
    expect(existsSync(join(raiz, 'rascunhos', 'suja'))).toBe(false);
    expect(lstatSync(join(wt('suja'), 'node_modules')).isSymbolicLink()).toBe(true); // a junction também continua lá
  });
  it('depois do fim, a trilha sai da lista e o resumo acompanha', () => {
    expect(resumir(coletar(sim)).total).toBe(5);
  });
});
