// claude---(portao-parecer)
// Regra do dono: commit que mexe em teste (CAMINHOS_DE_TESTE: tests/ e a infraestrutura de teste) precisa de parecer de crítico que o aprove numa linha
// da tabela de rodadas de um rascunhos/relatorios/critica-*.md (parecer-regra.ts). O portão (L1 e --tudo; não o --rapido dos agentes) confere os commits
// desde a marca do último portão verde (.portao/verde.json) e reprova citando os que faltam. Consertos do Crivo (critica-portao-parecer.md, rodada 1):
// - os commits da trilha entram pelo `git log --no-merges`; o merge entra se a resolução dele (`git diff-tree --cc`, o que difere de TODOS os pais) mexe
//   em teste;
// - falha fechado: sem marca, ou com marca que não é ancestral do HEAD, reprova e manda gravar a base (`npm run portao -- --marcar <hash>`, o maestro, uma
//   vez); o detalhe imprime a marca e a data dela;
// - rebase com o mesmo patch não pede parecer novo: o commit cujo `git patch-id --stable` é o de um commit aprovado conta como aprovado.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CAMINHOS_DE_TESTE, CURTO, hashesCitados, linhasDeOk, semParecer, tocaTeste } from './parecer-regra.ts';
import type { CommitDeTeste } from './parecer-regra.ts';

export { semParecer } from './parecer-regra.ts';
export type { CommitDeTeste } from './parecer-regra.ts';

/** Onde os críticos gravam os pareceres (a Lâmina, o Crivo e os outros revisores). */
export const PASTA_PARECERES = 'D:/beyblade/rascunhos/relatorios';
const MARCA = '.portao/verde.json';

export interface Marca { readonly commit: string; readonly quando: string }
export interface Conferencia {
  readonly ok: boolean; readonly desde: string | null; readonly commits: readonly CommitDeTeste[]; readonly faltam: readonly CommitDeTeste[];
  readonly detalhe: string;
}

const git = (args: string[], cwd: string, input?: string): string => execFileSync(
  'git', ['-c', 'core.quotepath=off', ...args], { cwd, encoding: 'utf8', input, stdio: ['pipe', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 },
).trim();
const linhas = (s: string): string[] => s.split('\n').map((l) => l.trim()).filter(Boolean);

/** O texto de cada critica-*.md da pasta (pasta que não existe: nenhum). */
export function lerPareceres(pasta: string): string[] {
  if (!existsSync(pasta)) return [];
  return readdirSync(pasta).filter((f) => /^critica-.*\.md$/.test(f)).map((f) => readFileSync(join(pasta, f), 'utf8'));
}

/** Os commits de `desde`..HEAD que mexem em teste: os comuns pelo pathspec, e os merges cuja resolução (--cc) mexe. Do mais novo ao mais velho. */
export function commitsQueTocamTestes(cwd: string, desde: string): CommitDeTeste[] {
  const comuns = linhas(git(['log', '--no-merges', '--format=%H%x09%s', `${desde}..HEAD`, '--', ...CAMINHOS_DE_TESTE], cwd));
  const merges = linhas(git(['rev-list', '--merges', `${desde}..HEAD`], cwd))
    .filter((m) => linhas(git(['diff-tree', '--cc', '--no-commit-id', '--name-only', '-r', m], cwd)).some(tocaTeste))
    .map((m) => `${m}\t${git(['log', '-1', '--format=%s', m], cwd)}`);
  return [...comuns, ...merges].map((l) => {
    const [hash, ...assunto] = l.split('\t');
    return { hash: hash!, assunto: assunto.join('\t') };
  });
}

export function lerMarca(cwd: string): Marca | null {
  try {
    const m = JSON.parse(readFileSync(join(cwd, MARCA), 'utf8')) as Partial<Marca>;
    return m.commit ? { commit: m.commit, quando: m.quando ?? '?' } : null;
  } catch { return null; }
}

/** Grava a marca (o portão verde, ou o --marcar do maestro): o commit inteiro, que tem de ser ancestral do HEAD. */
export function gravarMarca(cwd: string, commit: string): Marca {
  const inteiro = git(['rev-parse', '--verify', `${commit}^{commit}`], cwd);
  git(['merge-base', '--is-ancestor', inteiro, 'HEAD'], cwd);
  const m: Marca = { commit: inteiro, quando: new Date().toISOString() };
  mkdirSync(join(cwd, '.portao'), { recursive: true });
  writeFileSync(join(cwd, MARCA), JSON.stringify(m, null, 2));
  return m;
}

const ehAncestral = (cwd: string, c: string): boolean => { try { git(['merge-base', '--is-ancestor', c, 'HEAD'], cwd); return true; } catch { return false; } };

/** O patch-id estável do commit (null: merge, commit vazio ou que não existe aqui). */
function patchId(cwd: string, hash: string): string | null {
  try {
    if (git(['show', '-s', '--format=%P', `${hash}^{commit}`], cwd).split(' ').length !== 1) return null; // merge (ou raiz sem pai: vazio, 1 item)
    return git(['patch-id', '--stable'], cwd, git(['show', '--format=', hash], cwd) + '\n').split(' ')[0] || null; } catch { return null; }
}

/** Dos que faltam, os que não têm o mesmo patch de um commit aprovado (o rebase sem conflito herda o parecer). */
function semPatchAprovado(cwd: string, faltam: readonly CommitDeTeste[], textos: readonly string[]): CommitDeTeste[] {
  if (faltam.length === 0) return [];
  const aprovados = new Set(hashesCitados(linhasDeOk(textos)).map((h) => patchId(cwd, h)).filter((p): p is string => p !== null));
  return faltam.filter((c) => { const p = patchId(cwd, c.hash); return p === null || !aprovados.has(p); });
}

const SEM_MARCA = 'grave a base com `npm run portao -- --marcar <hash>` (o maestro, uma vez)';

/** A conferência inteira; falha fechado sem marca válida. */
export function conferirPareceres(cwd: string, pasta: string = PASTA_PARECERES): Conferencia {
  const marca = lerMarca(cwd);
  const nada = (detalhe: string): Conferencia => ({ ok: false, desde: null, commits: [], faltam: [], detalhe });
  if (!marca) return nada(`sem marca de portão verde: ${SEM_MARCA}`);
  if (!ehAncestral(cwd, marca.commit)) return nada(`a marca ${marca.commit.slice(0, CURTO)} (${marca.quando}) não é ancestral do HEAD: ${SEM_MARCA}`);
  const textos = lerPareceres(pasta), commits = commitsQueTocamTestes(cwd, marca.commit);
  const faltam = semPatchAprovado(cwd, semParecer(commits, textos), textos);
  const origem = `desde a marca ${marca.commit.slice(0, CURTO)} de ${marca.quando}`;
  const lista = faltam.map((c) => `${c.hash.slice(0, CURTO)} (${c.assunto.slice(0, 60)})`).join(', ');
  const detalhe = faltam.length > 0
    ? `${faltam.length} de ${commits.length} commit(s) que mexem em teste sem linha de OK em ${pasta}/critica-*.md (${origem}): ${lista}`
    : `${commits.length} commit(s) que mexem em teste, todos com OK (${origem})`;
  return { ok: faltam.length === 0, desde: marca.commit, commits, faltam, detalhe };
}
