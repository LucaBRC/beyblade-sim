// claude---(bancada-duelo)
// Um duelo sem tela: dois beys lançados de lados opostos do estádio, até a rodada ter resultado
// (game/placar) ou até o teto de tempo. A bancada guarda o que é igual em todos os duelos (chão,
// materiais, arena, regras, giro do lançador) e compila cada bey uma vez só.

import type { Dados } from '../../content/carregar.ts';
import { resolver } from '../../content/carregar.ts';
import { compilarBey } from '../../content/compilar-bey.ts';
import { compilarEstadio } from '../../content/compilar-estadio.ts';
import { compilarArena } from '../../content/compilar-arena.ts';
import { compilarMateriais } from '../../content/compilar-materiais.ts';
import { criarPrng } from '../../core/prng.ts';
import { resultadoDaRodada } from '../../game/placar.ts';
import type { Regras, ResultadoRodada } from '../../game/placar.ts';
import type { Arena } from '../../sim/arena.ts';
import type { BeySpec } from '../../sim/bey-spec.ts';
import type { Chao } from '../../sim/chao.ts';
import { criarChaoGrade } from '../../sim/chao-grade.ts';
import type { Comando, Fato, LaunchParams } from '../../sim/comandos.ts';
import type { TabelaMateriais } from '../../sim/materiais.ts';
import { criarMundo, enfileirar, passo } from '../../sim/mundo.ts';
import type { Mundo } from '../../sim/mundo.ts';
import { lancamento, perturbar } from './lancamentos.ts';
import type { Estilo } from './lancamentos.ts';

export interface Bancada {
  readonly chao: Chao;
  readonly materiais: TabelaMateriais;
  readonly arena: Arena;
  readonly regras: Regras;
  /** giro do lançador, rad/s */
  readonly omegaLancador: number;
  /** bey compilado pelo id (com cache) */
  spec(id: string): BeySpec;
}

export function criarBancada(dados: Dados, estadio = 'bb10'): Bancada {
  if (!dados.regras) throw new Error('data/regras.ts não carregou: o duelo precisa das regras');
  if (!dados.fisica) throw new Error('data/fisica.ts não carregou');
  const cache = new Map<string, BeySpec>();
  return {
    chao: criarChaoGrade(compilarEstadio(estadio, dados)),
    materiais: compilarMateriais(dados),
    arena: compilarArena(estadio, dados),
    regras: dados.regras,
    omegaLancador: resolver(dados.fisica.lancadorRpm, 'fisica.lancadorRpm', dados.tuning),
    spec(id) {
      let s = cache.get(id);
      if (!s) cache.set(id, (s = compilarBey(id, dados)));
      return s;
    },
  };
}

export interface OpcoesDuelo {
  readonly estiloA?: Estilo;
  readonly estiloB?: Estilo;
  /** padrão 300 s (comportamento 21) */
  readonly tetoSegundos?: number;
  /** padrão true: o erro humano no lançamento, pelo PRNG da semente */
  readonly perturbar?: boolean;
  /** chamado depois de cada passo, com os fatos dele (telemetria das métricas de fidelidade) */
  readonly aoPasso?: (m: Mundo, fatos: readonly Fato[]) => void;
  readonly dt?: number; // claude---(passo-configuravel) s por tick; padrão DT (2 kHz)
}

export interface Duelo {
  /** null: bateu no teto sem resultado */
  readonly resultado: ResultadoRodada | null;
  readonly fatos: readonly Fato[];
  readonly ticks: number;
  readonly mundo: Mundo;
}

// claude---(replay-duelo)
/** Os dois comandos de lançamento do duelo (lado 0 e 1), perturbados pelo PRNG da semente, na ordem de rodarDuelo. */
export function comandosDeLancamento(
  banc: Bancada, specs: readonly [BeySpec, BeySpec], semente: number, op: Pick<OpcoesDuelo, 'estiloA' | 'estiloB' | 'perturbar'> = {},
): Comando[] {
  const prng = criarPrng(semente);
  const estilos = [op.estiloA ?? 'normal', op.estiloB ?? 'normal'] as const;
  return ([0, 1] as const).map((lado): Comando => {
    const base = lancamento(specs[lado], lado, estilos[lado], banc.omegaLancador);
    return { tick: 0, tipo: 'lancar', corpo: lado, params: op.perturbar === false ? base : perturbar(base, prng) };
  });
}

/** a e b: id do bey ou um BeySpec pronto (variantes sintéticas da fidelidade). */
export function rodarDuelo(banc: Bancada, a: string | BeySpec, b: string | BeySpec, semente: number, op: OpcoesDuelo = {}): Duelo {
  const specs = [a, b].map((x) => (typeof x === 'string' ? banc.spec(x) : x)) as [BeySpec, BeySpec];
  const mundo = criarMundo({ chao: banc.chao, beys: specs, semente, materiais: banc.materiais, arena: banc.arena, ...(op.dt ? { dt: op.dt } : {}) }); // claude---(passo-configuravel)
  // claude---(replay-duelo) os comandos saem de comandosDeLancamento, a mesma função que o replay de duelo grava
  for (const c of comandosDeLancamento(banc, specs, semente, op)) enfileirar(mundo, c);
  const fatos: Fato[] = [];
  const teto = (op.tetoSegundos ?? 300) / mundo.dt; // claude---(passo-configuravel)
  let resultado: ResultadoRodada | null = null;
  while (mundo.tick < teto && !resultado) {
    const novos = passo(mundo);
    fatos.push(...novos);
    op.aoPasso?.(mundo, novos);
    if (novos.some((f) => f.tipo === 'saiu' || f.tipo === 'parou')) resultado = resultadoDaRodada(fatos, banc.regras);
  }
  return { resultado, fatos, ticks: mundo.tick, mundo };
}

// claude---(bancada-solo) um bey sozinho: base dos comportamentos solo e dos alvos da calibração
export interface OpcoesSolo extends Omit<OpcoesDuelo, 'estiloA' | 'estiloB'> {
  readonly estilo?: Estilo;
  /** lançamento pronto (ignora estilo e perturbação) */
  readonly params?: LaunchParams;
}

export interface Solo {
  /** o fato que encerrou (parou ou saiu); null: bateu no teto */
  readonly fim: Fato | null;
  readonly fatos: readonly Fato[];
  readonly ticks: number;
  readonly mundo: Mundo;
}

/** Lança do lado 0, como na bancada de duelo, até parar, sair ou bater no teto. */
export function rodarSolo(banc: Bancada, bey: string | BeySpec, semente: number, op: OpcoesSolo = {}): Solo {
  const spec = typeof bey === 'string' ? banc.spec(bey) : bey;
  const mundo = criarMundo({ chao: banc.chao, beys: [spec], semente, materiais: banc.materiais, arena: banc.arena, ...(op.dt ? { dt: op.dt } : {}) }); // claude---(passo-configuravel)
  const base = lancamento(spec, 0, op.estilo ?? 'normal', banc.omegaLancador);
  const params = op.params ?? (op.perturbar === false ? base : perturbar(base, criarPrng(semente)));
  enfileirar(mundo, { tick: 0, tipo: 'lancar', corpo: 0, params });
  const fatos: Fato[] = [];
  const teto = (op.tetoSegundos ?? 300) / mundo.dt; // claude---(passo-configuravel)
  let fim: Fato | null = null;
  while (mundo.tick < teto && !fim) {
    const novos = passo(mundo);
    fatos.push(...novos);
    op.aoPasso?.(mundo, novos);
    fim = novos.find((f) => f.tipo === 'saiu' || f.tipo === 'parou') ?? null;
  }
  return { fim, fatos, ticks: mundo.tick, mundo };
}
