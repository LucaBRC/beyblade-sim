// claude---(testes-camadas)
// O conjunto fixo de fumaça do L0 (portao --rapido): o que roda sempre, além de tsc, tests/arquitetura e os testes que o diff toca.
// O tests/sim inteiro e os replays inteiros ficam no L1 (o portão normal); nada disto vai para .pesado. Alvo do L0: ≤ 3 min.

/** As invariantes de energia e de conservação da física (os arquivos rodam em segundos): se a física quebrou, é aqui que aparece primeiro. */
export const FUMACA_SIM: readonly string[] = [
  'tests/sim/macio-energia.test.ts',
  'tests/sim/manifold-energia.test.ts',
  'tests/sim/atrito-energia.test.ts',
  'tests/sim/arcade-conservar.test.ts',
  'tests/sim/colisao.test.ts',
];

/** Os replays curtos (20 000 ticks: a física pura e o arcade) do replays.test.ts; a variável REPLAYS_SO, que o portão passa, estreita o arquivo a estes. */
export const FUMACA_REPLAYS: readonly string[] = ['solo-pegasus.json', 'arcade-pegasus-libra.json'];
export const ARQUIVO_REPLAYS = 'tests/replays/replays.test.ts';

/**
 * Acima disto, os testes que o diff toca não entram no L0. Uma linha em src/sim (contato-roda-chao.ts) faz o --changed escolher 139 arquivos
 * (63 de tests/sim e os 4 de replays): o L0 passaria dos 10 min. Aí ele roda só a fumaça e o resto é do L1 (portao --todos-tocados roda todos).
 */
export const LIMITE_TOCADOS = 20;

export interface EscolhaTocados { readonly rodar: readonly string[]; readonly aviso: string | null }

/** Puro: dos testes que o diff toca (null = não deu para listar), os que o L0 roda e o aviso para o agente. */
export function escolherTocados(tocados: readonly string[] | null, todos: boolean, limite = LIMITE_TOCADOS): EscolhaTocados {
  if (tocados === null) return { rodar: [], aviso: 'não deu para listar os testes que o diff toca: rodo só a arquitetura e a fumaça' };
  if (todos || tocados.length <= limite) return { rodar: tocados, aviso: null };
  return {
    rodar: [],
    aviso: `o diff toca ${tocados.length} arquivos de teste (mais de ${limite}): o L0 roda só a fumaça; `
      + 'o resto é do portão normal (L1). --todos-tocados roda todos',
  };
}
