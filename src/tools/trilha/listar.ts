// claude---(trilha-listar)
// npm run trilha -- listar: uma linha por worktree do repositório (caminho, branch, mergeada no master?, arquivos sujos fora de _rascunho/, _rascunho/
// presente?, idade do último commit em dias, ignorados que não se regeneram) e um resumo. Só lê, não remove nada. O que decide (parsear o git, contar
// sujos, classificar, formatar) é puro; coletar() é a que fala com o git e o disco.

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

export interface Wt { readonly pasta: string; readonly hash: string; readonly ramo: string | null; readonly ausente: boolean }
export interface Linha extends Wt {
  readonly mergeada: boolean | null; // null = o git não soube dizer (ou a pasta sumiu)
  readonly nova: boolean; // a branch nunca teve commit (só "Created from" e fast-forward no reflog): trilha recém-aberta, talvez em uso
  readonly sujos: number;
  readonly rascunho: boolean;
  readonly ignorados: readonly string[]; // ignorados pelo git que não se regeneram (.fidelidade/, .portao/...)
  readonly idade: number | null; // dias desde o último commit
  readonly principal: boolean;
}
export interface Resumo {
  readonly total: number; readonly candidatas: string[]; readonly sujas: number; readonly novas: number; readonly destacadas: number;
  readonly ausentes: number;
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

const linhasDe = (status: string): string[] => status.replace(/\r/g, '').split('\n');

/** Arquivos sujos de `git status --porcelain [--ignored]`, sem o `_rascunho/` da raiz da worktree (o fim o move) e sem os ignorados (`!!`). */
export function contarSujos(status: string): number {
  return linhasDe(status).filter((l) => l.length > 3 && !l.startsWith('!!') && !/^"?_rascunho\//.test(l.slice(3))).length;
}

/** O que se regenera (node_modules, dist, public/modelos e sfx, bytecode, logs, o cadeado da fila): ignorado que o `fim` pode apagar sem perda. */
const REGENERAVEL = /^(dist|public|\.fila-medicao|D:)\/|(^|\/)(node_modules|__pycache__)\/$|\.log$/;

/** Ignorados de `git status --porcelain --ignored` que não se regeneram (as medidas de .fidelidade/, a saída de .portao/...). */
export function ignoradosGuardaveis(status: string): string[] {
  return linhasDe(status).filter((l) => l.startsWith('!! ')).map((l) => l.slice(3).replace(/^"|"$/g, '')).filter((p) => !REGENERAVEL.test(p));
}

/** Reflog de uma branch só com "Created from" e fast-forward: ela nunca recebeu commit (um `commit:`, `rebase`, `reset`... já tira dela o "nova"). */
export function semTrabalho(assuntos: readonly string[]): boolean {
  return assuntos.length > 0 && assuntos.every((a) => /^(branch: Created from|merge .*: Fast-forward)/.test(a));
}

export const idadeEmDias = (commitSeg: number, agoraSeg: number): number => Math.max(0, Math.floor((agoraSeg - commitSeg) / 86400));

/** Mergeadas, limpas e que já tiveram commit são as candidatas ao `fim`; a principal, a ausente e a trilha nova nunca. */
export function resumir(linhas: readonly Linha[]): Resumo {
  const vivas = linhas.filter((l) => !l.principal && !l.ausente);
  return {
    total: linhas.length,
    candidatas: vivas.filter((l) => l.mergeada === true && l.sujos === 0 && !l.nova).map((l) => l.pasta),
    sujas: vivas.filter((l) => l.sujos > 0).length,
    novas: vivas.filter((l) => l.nova).length,
    destacadas: linhas.filter((l) => l.ramo === null && !l.ausente).length,
    ausentes: linhas.filter((l) => l.ausente).length,
  };
}

const rotuloRamo = (l: Linha): string => l.ramo ?? `detached ${l.hash.slice(0, 7)}`;
const rotuloMerge = (l: Linha): string => (l.nova ? 'nova (sem commit)' : l.mergeada === null ? '?' : l.mergeada ? 'mergeada' : 'não mergeada');

/** Uma linha por worktree, com as colunas alinhadas, e o resumo no fim. */
export function formatar(linhas: readonly Linha[]): string {
  const vivas = linhas.filter((l) => !l.ausente);
  const wPasta = Math.max(0, ...linhas.map((l) => l.pasta.length)), wRamo = Math.max(0, ...vivas.map((l) => rotuloRamo(l).length));
  const wMerge = Math.max(0, ...vivas.map((l) => rotuloMerge(l).length));
  const corpo = linhas.map((l) => {
    const pasta = l.pasta.padEnd(wPasta);
    if (l.ausente) return `${pasta}  pasta ausente (git worktree prune)`;
    const estado = `sujos ${l.sujos}  _rascunho ${l.rascunho ? 'sim' : 'não'}  ${l.idade ?? '?'} d`;
    const ignorados = l.ignorados.length > 0 ? `  ignorados ${l.ignorados.join(' ')}` : '';
    return `${pasta}  ${rotuloRamo(l).padEnd(wRamo)}  ${rotuloMerge(l).padEnd(wMerge)}  ${estado}${ignorados}`;
  });
  const r = resumir(linhas);
  const comandos = r.candidatas.flatMap((p) => {
    const l = linhas.find((x) => x.pasta === p)!, nome = basename(p);
    return l.ramo === `trilha/${nome}` ? [`  npm run trilha -- fim ${nome}`] : [];
  });
  return [
    ...corpo, '',
    [`total ${r.total}`, `mergeadas e limpas (candidatas ao fim): ${r.candidatas.length}`, `sujas: ${r.sujas}`, `novas (sem commit): ${r.novas}`,
      `destacadas: ${r.destacadas}`, `ausentes: ${r.ausentes}`].join(' · '),
    ...(comandos.length > 0 ? ['candidatas (o fim move o _rascunho/ e o .fidelidade/ para rascunhos/<trilha>/; nada foi removido agora):', ...comandos] : []),
  ].join('\n');
}

const git = (cwd: string, args: string[]) => spawnSync('git', ['-C', cwd, ...args], { encoding: 'utf8' });

/** A branch nunca teve commit? (o fim recusa essa trilha sem --nova). Sem reflog legível, não afirma: false. */
export function semCommit(principal: string, ramo: string): boolean {
  const r = git(principal, ['reflog', 'show', '--format=%gs', `refs/heads/${ramo}`]);
  return r.status === 0 && semTrabalho(linhasDe(r.stdout).filter((l) => l !== ''));
}

/** Lê o estado de cada worktree. `agoraSeg` e `base` entram por parâmetro para o teste. */
export function coletar(principal: string, agoraSeg: number = Date.now() / 1000, base = 'master'): Linha[] {
  return parsearWorktrees(git(principal, ['worktree', 'list', '--porcelain']).stdout).map((w) => {
    const ehPrincipal = resolve(w.pasta) === resolve(principal);
    if (w.ausente || !existsSync(w.pasta)) {
      return { ...w, ausente: true, mergeada: null, nova: false, sujos: 0, rascunho: false, ignorados: [], idade: null, principal: ehPrincipal };
    }
    const anc = git(principal, ['merge-base', '--is-ancestor', w.hash, base]).status;
    const commit = Number(git(w.pasta, ['log', '-1', '--format=%ct', 'HEAD']).stdout.trim());
    const status = git(w.pasta, ['status', '--porcelain', '--ignored']).stdout;
    return {
      ...w, ausente: false, principal: ehPrincipal,
      mergeada: anc === 0 ? true : anc === 1 ? false : null,
      nova: !ehPrincipal && w.ramo !== null && semCommit(principal, w.ramo),
      sujos: contarSujos(status),
      rascunho: existsSync(join(w.pasta, '_rascunho')),
      ignorados: ignoradosGuardaveis(status),
      idade: Number.isFinite(commit) && commit > 0 ? idadeEmDias(commit, agoraSeg) : null,
    };
  });
}
