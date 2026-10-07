// claude---(balanceamento-v3)
// Um filho da medida: os pares dele (índice j % filhos), as sementes 1…N de cada um (s × 7919, lados alternados), no Arcade padrão (v3 ligado)
// com o equilíbrio da configuração. Para quando o sinal de parada sobe; duelo cortado não conta.
import { parentPort, workerData } from 'node:worker_threads';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../../content/atributos-rodada.ts';
import { avancar, novaRodada } from '../../visao/batalha.ts';
import { DT } from '../../../sim/mundo.ts';
import { contexto, TETO_S } from '../confrontos/duelo.ts';

export interface Duelo { a: string; b: string; semente: number; vencedor: string | null; fim: string; duracao: number }
const { pares, parar, recuo, inclinacao, elastico, teto, sementes, tuning = {} } = workerData as {
  pares: [string, string][]; parar: SharedArrayBuffer; recuo: number; inclinacao: number; elastico: number; teto: number; sementes: number;
  /** claude---(atributos-v4) o --tuning (o medir.ts já recusou as chaves de fora), por cima das 4 do equilíbrio */
  tuning?: Record<string, number>
};
const sinal = new Int32Array(parar);
const base = await carregarDadosNode();
const dados = {
  ...base,
  tuning: {
    ...base.tuning, 'arcade.equilibrio.recuo': recuo, 'arcade.equilibrio.inclinacao': inclinacao, 'arcade.equilibrio.elastico': elastico,
    'arcade.equilibrio.tetoElastico': teto, ...tuning // claude---(atributos-v4)
  }
};
const ctx = contexto(dados), arcade = compilarArcade(dados);
const duelos: Duelo[] = [];
fora: for (const [a, b] of pares) {
  for (let s = 1; s <= sementes; s++) {
    const trocar = s % 2 === 0, ids = trocar ? [b, a] : [a, b];
    const r = novaRodada(ctx, ids[0]!, ids[1]!, s * 7919, arcadeDaRodada(dados, arcade, ids));
    while (!r.resultado && r.mundo.tick < TETO_S / DT) {
      if (r.mundo.tick % 1000 === 0 && Atomics.load(sinal, 0)) break fora;
      avancar(r, ctx);
    }
    const v = r.resultado?.vencedor;
    duelos.push(
      {
        a, b, semente: s, vencedor: v === undefined || v === null ? null : ids[v]!, fim: r.resultado?.finalizacao ?? 'teto',
        duracao: (r.resultado?.tick ?? r.mundo.tick) * DT
      }
    );
  }
}
parentPort!.postMessage({ duelos });
