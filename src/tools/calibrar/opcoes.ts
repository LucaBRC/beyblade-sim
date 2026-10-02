// claude---(calibrar-paralelo)
// Opções de linha de comando do calibrador e as constantes de cada modo.
//   --workers N   threads de medida (padrão: núcleos − 1, mínimo 1; 0 = serial no processo principal)
//   --rapido      versão reduzida p/ conferência: 1 chave, 2 iterações, teto 30 s (exige --saida)
//   --saida ARQ   onde gravar o resultado (padrão: data/tuning/calibracao.ts)

import { availableParallelism } from 'node:os';
import { TETO_SOLO } from './alvos.ts';

export interface Opcoes {
  readonly workers: number;
  readonly rapido: boolean;
  readonly saida: string | null;
  readonly voltas: number;
  readonly iteracoes: number;
  readonly tetoSegundos: number;
  /** null: todas as chaves */
  readonly chaves: readonly string[] | null;
}

export function lerOpcoes(argv: readonly string[]): Opcoes {
  const valor = (nome: string): string | null => {
    const i = argv.indexOf(nome);
    if (i < 0) return null;
    const v = argv[i + 1];
    if (v === undefined || v.startsWith('--')) throw new Error(`${nome} pede um valor`);
    return v;
  };
  const rapido = argv.includes('--rapido');
  const saida = valor('--saida');
  if (rapido && !saida) throw new Error('--rapido grava só em --saida <arq>: não sobrescreve data/tuning/calibracao.ts');
  const w = valor('--workers');
  const workers = w === null ? Math.max(1, availableParallelism() - 1) : Number(w);
  if (!Number.isInteger(workers) || workers < 0) throw new Error(`--workers inválido: ${w}`);
  return rapido
    ? { workers, rapido, saida, voltas: 2, iteracoes: 2, tetoSegundos: 30, chaves: ['fisica.arFormato'] }
    : { workers, rapido, saida, voltas: 2, iteracoes: 6, tetoSegundos: TETO_SOLO, chaves: null };
}
