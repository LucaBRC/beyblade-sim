// claude---(portao-parecer)
// Regra do dono: commit que muda algo em tests/ precisa de parecer de crítico citando o hash dele (os 8 primeiros caracteres, ou mais) num
// rascunhos/relatorios/critica-*.md. O portão (L1, não o --rapido dos agentes) lista os commits que tocam tests/ desde a última marca de portão verde
// (.portao/verde.json, gravada pelo portão quando tudo passa num commit limpo) e reprova citando os que não têm parecer. O commit de merge conta pelos
// commits da trilha: `git log --no-merges` no intervalo pega os da trilha que o merge trouxe. Sem marca, o ponto de partida é o merge-base com o master.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Onde os críticos gravam os pareceres (a Lâmina e os outros revisores). */
export const PASTA_PARECERES = 'D:/beyblade/rascunhos/relatorios';
const MARCA = '.portao/verde.json';
const CURTO = 8;

export interface CommitDeTeste { readonly hash: string; readonly assunto: string }
export interface Conferencia {
  readonly ok: boolean; readonly desde: string | null; readonly commits: readonly CommitDeTeste[]; readonly faltam: readonly CommitDeTeste[];
  readonly detalhe: string;
}

const git = (args: string[], cwd: string): string => execFileSync(
  'git', ['-c', 'core.quotepath=off', ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 },
).trim();

/** Puro: os commits cujo hash (os 8 primeiros caracteres) nenhum parecer cita; maiúsculas não contam. */
export function semParecer(commits: readonly CommitDeTeste[], textos: readonly string[]): CommitDeTeste[] {
  const tudo = textos.join('\n').toLowerCase();
  return commits.filter((c) => !tudo.includes(c.hash.slice(0, CURTO).toLowerCase()));
}

/** O texto de cada critica-*.md da pasta (pasta que não existe: nenhum). */
export function lerPareceres(pasta: string): string[] {
  if (!existsSync(pasta)) return [];
  return readdirSync(pasta).filter((f) => /^critica-.*\.md$/.test(f)).map((f) => readFileSync(join(pasta, f), 'utf8'));
}

/** Os commits (sem os de merge) de `desde`..HEAD que mudam algo em tests/, do mais novo ao mais velho. */
export function commitsQueTocamTestes(cwd: string, desde: string): CommitDeTeste[] {
  return git(['log', '--no-merges', '--format=%H%x09%s', `${desde}..HEAD`, '--', 'tests/'], cwd).split('\n').filter(Boolean).map((l) => {
    const [hash, ...assunto] = l.split('\t');
    return { hash: hash!, assunto: assunto.join('\t') };
  });
}

export function lerMarca(cwd: string): string | null {
  try { return (JSON.parse(readFileSync(join(cwd, MARCA), 'utf8')) as { commit?: string }).commit ?? null; } catch { return null; }
}

/** Grava o commit do último portão verde (o próximo portão confere a partir dele). */
export function gravarMarca(cwd: string, commit: string): void {
  mkdirSync(join(cwd, '.portao'), { recursive: true });
  writeFileSync(join(cwd, MARCA), JSON.stringify({ commit, quando: new Date().toISOString() }, null, 2));
}

/** O ponto de partida: a marca, se o commit dela ainda existe; senão o merge-base com o master. */
function pontoDePartida(cwd: string): { desde: string | null; origem: string } {
  const marca = lerMarca(cwd);
  if (marca) {
    try {
      git(['cat-file', '-e', `${marca}^{commit}`], cwd);
      return { desde: marca, origem: `desde o último portão verde ${marca.slice(0, CURTO)}` };
    } catch { /* o commit da marca sumiu: cai no merge-base */ }
  }
  try {
    const mb = git(['merge-base', 'HEAD', 'master'], cwd);
    return { desde: mb, origem: `sem marca de portão verde: desde o merge-base com o master ${mb.slice(0, CURTO)}` };
  } catch { return { desde: null, origem: 'sem marca e sem master' }; }
}

/** A conferência inteira: reprova se algum commit que toca tests/ desde o ponto de partida não tem parecer citando o hash. */
export function conferirPareceres(cwd: string, pasta: string = PASTA_PARECERES): Conferencia {
  const { desde, origem } = pontoDePartida(cwd);
  if (desde === null) return { ok: false, desde, commits: [], faltam: [], detalhe: `${origem}: não deu para listar os commits` };
  const commits = commitsQueTocamTestes(cwd, desde), faltam = semParecer(commits, lerPareceres(pasta));
  const lista = faltam.map((c) => `${c.hash.slice(0, CURTO)} (${c.assunto.slice(0, 60)})`).join(', ');
  const detalhe = faltam.length > 0
    ? `${faltam.length} de ${commits.length} commit(s) que mudam tests/ sem parecer em ${pasta}/critica-*.md (${origem}): ${lista}`
    : `${commits.length} commit(s) que mudam tests/, todos com parecer (${origem})`;
  return { ok: faltam.length === 0, desde, commits, faltam, detalhe };
}
