// claude---(trilha-listar)
// npm run trilha -- listar: uma linha por worktree do repositório (caminho, branch, mergeada no master?, arquivos sujos fora de _rascunho/, _rascunho/
// presente?, idade do último commit em dias) e um resumo. Só lê, não remove nada. O que decide (parsear o git, contar sujos, classificar, formatar) é puro;
// coletar() é a única parte que fala com o git e o disco.

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

export interface Wt { readonly pasta: string; readonly hash: string; readonly ramo: string | null; readonly ausente: boolean }
export interface Linha extends Wt {
  readonly mergeada: boolean | null; // null = o git não soube dizer (ou a pasta sumiu)
  readonly sujos: number;
  readonly rascunho: boolean;
  readonly idade: number | null; // dias desde o último commit
  readonly principal: boolean;
}
export interface Resumo {
  readonly total: number; readonly candidatas: string[]; readonly sujas: number; readonly destacadas: number; readonly ausentes: number;
}

/** Saída de `git worktree list --porcelain`: blocos separados por linha em branco; a worktree bare fica de fora. */
export function parsearWorktrees(texto: string): Wt[] {
  const out: Wt[] = [];
  for (const bloco of texto.replace(/\r/g, '').split('\n\n')) {
    const linhas = bloco.split('\n').filter((l) => l !== '');
    const pasta = linhas.find((l) => l.startsWith('worktree '))?.slice('worktree '.length);
    if (pasta === undefined || linhas.includes('bare')) continue;
    const ramo = linhas.find((l) => l.startsWith('branch '))?.slice('branch refs/heads/'.length) ?? null;
    const hash = linhas.find((l) => l.startsWith('HEAD '))?.slice('HEAD '.length) ?? '';
    out.push({ pasta, hash, ramo, ausente: linhas.some((l) => l.startsWith('prunable')) });
  }
  return out;
}

/** Arquivos sujos de `git status --porcelain`, sem o `_rascunho/` da raiz da worktree (o fim o move antes de remover). */
export function contarSujos(status: string): number {
  return status.replace(/\r/g, '').split('\n').filter((l) => l.length > 3 && !/^"?_rascunho\//.test(l.slice(3))).length;
}

export const idadeEmDias = (commitSeg: number, agoraSeg: number): number => Math.max(0, Math.floor((agoraSeg - commitSeg) / 86400));

/** Mergeadas e limpas são as candidatas ao `fim`; a principal e a pasta ausente nunca. Uma destacada limpa e mergeada também é candidata. */
export function resumir(linhas: readonly Linha[]): Resumo {
  const vivas = linhas.filter((l) => !l.principal && !l.ausente);
  return {
    total: linhas.length,
    candidatas: vivas.filter((l) => l.mergeada === true && l.sujos === 0).map((l) => l.pasta),
    sujas: vivas.filter((l) => l.sujos > 0).length,
    destacadas: linhas.filter((l) => l.ramo === null && !l.ausente).length,
    ausentes: linhas.filter((l) => l.ausente).length,
  };
}

const rotuloRamo = (l: Linha): string => l.ramo ?? `detached ${l.hash.slice(0, 7)}`;

/** Uma linha por worktree, com as colunas alinhadas, e o resumo no fim. */
export function formatar(linhas: readonly Linha[]): string {
  const vivas = linhas.filter((l) => !l.ausente);
  const wPasta = Math.max(0, ...linhas.map((l) => l.pasta.length)), wRamo = Math.max(0, ...vivas.map((l) => rotuloRamo(l).length));
  const corpo = linhas.map((l) => {
    const pasta = l.pasta.padEnd(wPasta);
    if (l.ausente) return `${pasta}  pasta ausente (git worktree prune)`;
    const merge = l.mergeada === null ? '?' : l.mergeada ? 'mergeada' : 'não mergeada';
    const sujos = `sujos ${l.sujos}  _rascunho ${l.rascunho ? 'sim' : 'não'}  ${l.idade ?? '?'} d`;
    return `${pasta}  ${rotuloRamo(l).padEnd(wRamo)}  ${merge.padEnd(12)}  ${sujos}`;
  });
  const r = resumir(linhas);
  const comandos = r.candidatas.flatMap((p) => {
    const l = linhas.find((x) => x.pasta === p)!, nome = basename(p);
    return l.ramo === `trilha/${nome}` ? [`  npm run trilha -- fim ${nome}`] : [];
  });
  return [
    ...corpo, '',
    [`total ${r.total}`, `mergeadas e limpas (candidatas ao fim): ${r.candidatas.length}`, `sujas: ${r.sujas}`, `destacadas: ${r.destacadas}`,
      `ausentes: ${r.ausentes}`].join(' · '),
    ...(comandos.length > 0 ? ['candidatas (o fim move o _rascunho/ para rascunhos/<trilha>/ antes de remover; nada foi removido agora):', ...comandos] : []),
  ].join('\n');
}

const git = (cwd: string, args: string[]) => spawnSync('git', ['-C', cwd, ...args], { encoding: 'utf8' });

/** Lê o estado de cada worktree. `agoraSeg` e `base` entram por parâmetro para o teste. */
export function coletar(principal: string, agoraSeg: number = Date.now() / 1000, base = 'master'): Linha[] {
  return parsearWorktrees(git(principal, ['worktree', 'list', '--porcelain']).stdout).map((w) => {
    const ehPrincipal = resolve(w.pasta) === resolve(principal);
    if (w.ausente || !existsSync(w.pasta)) return { ...w, ausente: true, mergeada: null, sujos: 0, rascunho: false, idade: null, principal: ehPrincipal };
    const anc = git(principal, ['merge-base', '--is-ancestor', w.hash, base]).status;
    const commit = Number(git(w.pasta, ['log', '-1', '--format=%ct', 'HEAD']).stdout.trim());
    return {
      ...w, ausente: false, principal: ehPrincipal,
      mergeada: anc === 0 ? true : anc === 1 ? false : null,
      sujos: contarSujos(git(w.pasta, ['status', '--porcelain']).stdout),
      rascunho: existsSync(join(w.pasta, '_rascunho')),
      idade: Number.isFinite(commit) && commit > 0 ? idadeEmDias(commit, agoraSeg) : null,
    };
  });
}
