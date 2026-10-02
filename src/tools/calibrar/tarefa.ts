// claude---(calibrar-paralelo)
// A unidade de trabalho da calibração: um bey sozinho, uma semente, um tuning. É a mesma função no
// processo principal (modo serial) e nos workers, então o resultado não depende de quem rodou.

import type { Dados } from '../../content/carregar.ts';
import type { Fato } from '../../sim/comandos.ts';
import { criarBancada, rodarSolo } from '../bancada/duelo.ts';

export interface Tarefa {
  readonly bey: string;
  readonly semente: number;
  /** o tuning inteiro (o do dado mais as chaves em busca) */
  readonly tuning: Readonly<Record<string, number>>;
  readonly tetoSegundos: number;
}

export interface Saida {
  readonly ticks: number;
  /** o fato que encerrou (parou ou saiu); null: bateu no teto */
  readonly fim: Fato | null;
}

export function executarTarefa(dados: Dados, t: Tarefa): Saida {
  const banc = criarBancada({ ...dados, tuning: { ...t.tuning } });
  const { ticks, fim } = rodarSolo(banc, t.bey, t.semente, { tetoSegundos: t.tetoSegundos });
  return { ticks, fim };
}
