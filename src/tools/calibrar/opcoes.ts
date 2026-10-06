// claude---(calibrar-paralelo)
// Opções de linha de comando do calibrador e as constantes de cada modo.
//   --workers N   threads de medida (padrão: núcleos − 1, mínimo 1; 0 = serial no processo principal)
//   --rapido      versão reduzida p/ conferência: 1 chave, 2 iterações, teto 30 s (exige --saida)
//   --voltas N / --iteracoes N   voltas da busca coordenada (padrão 2) e cortes da seção áurea por chave (padrão 6) // claude---(calibrar-pontas)
//   --saida ARQ   onde gravar o resultado (padrão: data/tuning/calibracao.ts)
// claude---(calibrar-pontas)
//   --ar X        fixa fisica.arFormato em X antes da busca (e grava); sem ele, o ar fica como está
//   --aurea       usa a busca coordenada antiga (seção áurea, --voltas/--iteracoes) em vez da busca por faixa
//   --avaliacoes N   medidas por ponta na busca por faixa (padrão 6)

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
  /** claude---(calibrar-pontas) fisica.arFormato fixado antes da busca; null: o de hoje */
  readonly ar: number | null;
  /** claude---(calibrar-pontas) true: busca coordenada antiga; false: busca por faixa, uma ponta por vez em paralelo */
  readonly aurea: boolean;
  readonly avaliacoes: number;
}

export function lerOpcoes(argv: readonly string[]): Opcoes {
  const valor = (nome: string): string | null => {
    const i = argv.indexOf(nome);
    if (i < 0) return null;
    const v = argv[i + 1];
    if (v === undefined || v.startsWith('--')) throw new Error(`${nome} pede um valor`);
    return v;
  };
  const inteiro = (nome: string, padrao: number): number => { // claude---(calibrar-pontas)
    const v = valor(nome);
    const n = v === null ? padrao : Number(v);
    if (!Number.isInteger(n) || n < 1) throw new Error(`${nome} inválido: ${v}`);
    return n;
  };
  const rapido = argv.includes('--rapido');
  const saida = valor('--saida');
  if (rapido && !saida) throw new Error('--rapido grava só em --saida <arq>: não sobrescreve data/tuning/calibracao.ts');
  const w = valor('--workers');
  const workers = w === null ? Math.max(1, availableParallelism() - 1) : Number(w);
  if (!Number.isInteger(workers) || workers < 0) throw new Error(`--workers inválido: ${w}`);
  const a = valor('--ar'), ar = a === null ? null : Number(a); // claude---(calibrar-pontas)
  if (ar !== null && !(ar > 0)) throw new Error(`--ar inválido: ${a}`);
  const extra = { ar, aurea: rapido || argv.includes('--aurea'), avaliacoes: inteiro('--avaliacoes', 6) };
  return rapido
    ? { workers, rapido, saida, voltas: 2, iteracoes: 2, tetoSegundos: 30, chaves: ['fisica.arFormato'], ...extra }
    // claude---(calibrar-pontas)
    : { workers, rapido, saida, voltas: inteiro('--voltas', 2), iteracoes: inteiro('--iteracoes', 6), tetoSegundos: TETO_SOLO, chaves: null, ...extra };
}
