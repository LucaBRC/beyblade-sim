// claude---(portao-parecer) Repositório git temporário para os testes do parecer (não roda sozinho: não casa *.test.ts). Quem chama apaga com `limpar`.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const pastas: string[] = [];
export const limpar = (): void => { for (const p of pastas.splice(0)) rmSync(p, { recursive: true, force: true }); };
export const tmp = (prefixo: string): string => { const p = mkdtempSync(join(tmpdir(), prefixo)); pastas.push(p); return p; };

export interface Repo {
  readonly dir: string;
  readonly git: (...a: string[]) => string;
  /** escreve o arquivo (sem commit) */
  readonly por: (arq: string, texto: string) => void;
  /** escreve o arquivo, faz o commit e devolve o hash */
  readonly commit: (arq: string, msg: string, texto?: string) => string;
}

export function repo(): Repo {
  const dir = tmp('parecer-repo-');
  const git = (...a: string[]): string =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { cwd: dir, encoding: 'utf8' }).trim();
  git('init', '-q', '-b', 'master');
  const por = (arq: string, texto: string): void => { mkdirSync(dirname(join(dir, arq)), { recursive: true }); writeFileSync(join(dir, arq), texto); };
  const commit = (arq: string, msg: string, texto = `${msg}\n`): string => {
    por(arq, texto);
    git('add', '-A'); git('commit', '-q', '-m', msg);
    return git('rev-parse', 'HEAD');
  };
  return { dir, git, por, commit };
}

/** A linha de tabela de rodadas que aprova o commit (o formato que conta, parecer-regra.ts). */
export const linhaOk = (hash: string): string => `| 1 | \`${hash.slice(0, 8)}\` | OK |\n`;
