// claude---(infra-agentes)
// Carimbo de toda medida: o commit em que ela foi feita e se havia mudança sem commit. Relatório sem
// carimbo, ou com carimbo de outro commit, não vale para decidir nada (um diagnóstico já foi enganado
// por um relatório gerado antes da correção).

import { execFileSync } from 'node:child_process';

export interface Carimbo {
  /** hash curto do HEAD */
  readonly commit: string;
  /** ramo atual ('HEAD' se destacado) */
  readonly ramo: string;
  /** havia mudança sem commit no momento da medida */
  readonly sujo: boolean;
  /** ISO 8601 */
  readonly quando: string;
}

const git = (args: string[], cwd: string): string =>
  execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

export function carimbar(cwd = process.cwd()): Carimbo {
  return {
    commit: git(['rev-parse', '--short', 'HEAD'], cwd),
    ramo: git(['rev-parse', '--abbrev-ref', 'HEAD'], cwd),
    sujo: git(['status', '--porcelain', '--untracked-files=no'], cwd) !== '',
    quando: new Date().toISOString(),
  };
}

/** `abc1234` ou `abc1234*` (com mudança sem commit), para o começo de cada linha de relatório. */
export function rotulo(c: Carimbo): string {
  return c.commit + (c.sujo ? '*' : '');
}
