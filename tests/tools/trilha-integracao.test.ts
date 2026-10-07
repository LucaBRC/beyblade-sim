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
/** commit próprio na trilha; `emMaster` junta a branch no master (merge), como o maestro faz */
function comCommit(n: string, emMaster: boolean): void {
  escrever(join(wt(n), `${n}.txt`), `${n}\n`);
  git(wt(n), 'add', '.');
  git(wt(n), 'commit', '-m', `trabalho ${n}`);
  if (emMaster) git(sim, 'merge', '--no-edit', `trilha/${n}`);
}

beforeAll(() => {
  raiz = realpathSync(mkdtempSync(join(tmpdir(), 'trilha-integracao-')));
  sim = join(raiz, 'sim');
  mkdirSync(join(sim, 'node_modules'), { recursive: true });
  writeFileSync(join(sim, 'node_modules', 'pacote.txt'), 'x');
  git(raiz, 'init', '-b', 'master', sim);
  for (const [k, v] of [['user.name', 'teste'], ['user.email', 'teste@example.invalid'], ['commit.gpgsign', 'false']]) git(sim, 'config', k!, v!);
  writeFileSync(join(sim, '.gitignore'), 'node_modules\n.fidelidade/\n.portao/\n');
  writeFileSync(join(sim, 'a.txt'), 'um\n');
  git(sim, 'add', '.');
  git(sim, 'commit', '-m', 'inicio');
  for (const n of ['mergeada', 'viva', 'suja', 'so-rascunho', 'com-medida', 'nova-x', 'nova-ff']) {
    const r = trilha('nova', n);
    if (r.status !== 0) throw new Error(`trilha nova ${n}: ${r.stderr}`);
  }
  for (const n of ['mergeada', 'so-rascunho', 'com-medida']) comCommit(n, true); // já entraram no master
  comCommit('viva', false); // a viva tem commit que o master não tem
  comCommit('suja', false);
  git(wt('nova-ff'), 'merge', '--ff-only', 'master'); // a nova que acompanhou o master por fast-forward: continua sem commit próprio
  writeFileSync(join(wt('suja'), 'a.txt'), 'mudou\n'); // suja: 1 modificado + 1 novo fora do rascunho
  writeFileSync(join(wt('suja'), 'novo.txt'), 'x\n');
  escrever(join(wt('suja'), '_rascunho', 'nota.md'), 'n');
  escrever(join(wt('so-rascunho'), '_rascunho', 'sub', 'dado.md'), 'dado');
  escrever(join(wt('com-medida'), '.fidelidade', 'medida.json'), '{"fid":1}'); // ignorado pelo git, não se regenera
  escrever(join(wt('com-medida'), '.portao', 'saida.txt'), 'portao');
  git(sim, 'worktree', 'add', '--detach', join(raiz, 'wt', 'solta'), 'master');
}, 180_000);

afterAll(() => { rmSync(raiz, { recursive: true, force: true }); });

describe('trilha listar (só lê)', () => {
  it('uma linha por worktree: a principal, as 7 trilhas e a destacada', () => {
    const l = coletar(sim);
    expect(l).toHaveLength(9);
    expect(l.filter((x) => x.principal).map((x) => x.ramo)).toEqual(['master']);
    expect(doNome(l, 'solta').ramo).toBeNull();
  });
  it('mergeada? pelo ancestral do master: a que já entrou sim, a viva não, a destacada no master sim', () => {
    const l = coletar(sim);
    expect(doNome(l, 'mergeada').mergeada).toBe(true);
    expect(doNome(l, 'viva').mergeada).toBe(false);
    expect(doNome(l, 'solta').mergeada).toBe(true);
  });
  it('nova (sem commit): a recém-aberta e a que só acompanhou o master por fast-forward; quem teve commit não é', () => {
    const l = coletar(sim);
    expect(['nova-x', 'nova-ff'].map((n) => doNome(l, n).nova)).toEqual([true, true]);
    expect(['mergeada', 'viva', 'suja', 'so-rascunho', 'com-medida'].map((n) => doNome(l, n).nova)).toEqual([false, false, false, false, false]);
    expect(l.find((x) => x.principal)!.nova).toBe(false);
  });
  it('sujos fora do _rascunho/, a presença do _rascunho/ e os ignorados que não se regeneram (o node_modules não conta)', () => {
    const l = coletar(sim);
    expect(doNome(l, 'suja')).toMatchObject({ sujos: 2, rascunho: true, ignorados: [] });
    expect(doNome(l, 'so-rascunho')).toMatchObject({ sujos: 0, rascunho: true });
    expect(doNome(l, 'com-medida')).toMatchObject({ sujos: 0, rascunho: false, ignorados: ['.fidelidade/', '.portao/'] });
    expect(doNome(l, 'mergeada')).toMatchObject({ sujos: 0, rascunho: false, idade: 0, ignorados: [] });
  });
  it('o resumo: candidatas são as mergeadas, limpas e que já tiveram commit (as 2 novas, a suja, a viva e a principal ficam de fora)', () => {
    const r = resumir(coletar(sim));
    expect(r).toMatchObject({ total: 9, sujas: 1, novas: 2, destacadas: 1 });
    expect(r.candidatas.map((p) => resolve(p)).sort()).toEqual([wt('com-medida'), wt('mergeada'), wt('so-rascunho'), wt('solta')].sort());
  });
  it('pelo CLI: marca as novas, mostra os ignorados, não dá comando fim para a nova e não remove nem muda nada', () => {
    const antes = git(sim, 'worktree', 'list');
    const r = trilha('listar');
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/nova-x\s+trilha\/nova-x\s+nova \(sem commit\)/);
    expect(r.stdout).toMatch(/sujos 2\s+_rascunho sim/);
    expect(r.stdout).toMatch(/ignorados \.fidelidade\/ \.portao\//);
    expect(r.stdout).toMatch(/total 9/);
    expect(r.stdout).toMatch(/npm run trilha -- fim so-rascunho/);
    expect(r.stdout).not.toMatch(/fim nova-x/);
    expect(r.stdout).not.toMatch(/fim nova-ff/);
    expect(git(sim, 'worktree', 'list')).toBe(antes);
    expect(readFileSync(join(wt('suja'), '_rascunho', 'nota.md'), 'utf8')).toBe('n');
  });
  it('formatar devolve o mesmo texto que o CLI imprime', () => {
    expect(trilha('listar').stdout.trim()).toBe(formatar(coletar(sim)).trim());
  });
});

describe('trilha fim: recusa a trilha nova, move o que não se regenera e remove a worktree', () => {
  it.each(['nova-x', 'nova-ff'])('%s nunca teve commit: o fim recusa sem --nova e não toca em nada', (n) => {
    const r = trilha('fim', n);
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/nunca teve commit/);
    expect(r.stderr).toMatch(new RegExp(`fim ${n} --nova`));
    expect(existsSync(wt(n))).toBe(true);
    expect(git(sim, 'branch', '--list', `trilha/${n}`)).not.toBe('');
    expect(lstatSync(join(wt(n), 'node_modules')).isSymbolicLink()).toBe(true);
  });
  it('com --nova (decisão explícita) o fim encerra a trilha nova: remove a worktree e a branch', () => {
    const r = trilha('fim', 'nova-x', '--nova');
    expect(r.status, r.stderr).toBe(0);
    expect(existsSync(wt('nova-x'))).toBe(false);
    expect(git(sim, 'branch', '--list', 'trilha/nova-x')).toBe('');
  });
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
  it('o .fidelidade/ ignorado é movido, não apagado; o outro ignorado que se perde é avisado', () => {
    const r = trilha('fim', 'com-medida');
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toMatch(/ignorado preservado, movido para/);
    expect(r.stdout).toMatch(/ignorados que a remoção da worktree apaga junto: \.portao\//);
    expect(readFileSync(join(raiz, 'rascunhos', 'com-medida', '.fidelidade', 'medida.json'), 'utf8')).toBe('{"fid":1}');
    expect(existsSync(wt('com-medida'))).toBe(false);
  });
  it('outro arquivo sujo continua barrando o fim: nada é movido nem removido', () => {
    const r = trilha('fim', 'suja');
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/2 arquivo\(s\) sujo\(s\)/);
    expect(existsSync(join(wt('suja'), '_rascunho', 'nota.md'))).toBe(true);
    expect(existsSync(join(raiz, 'rascunhos', 'suja'))).toBe(false);
    expect(lstatSync(join(wt('suja'), 'node_modules')).isSymbolicLink()).toBe(true); // a junction também continua lá
  });
  it('depois dos fins, as trilhas saem da lista e o resumo acompanha', () => {
    expect(resumir(coletar(sim))).toMatchObject({ total: 6, novas: 1, sujas: 1 });
  });
});
