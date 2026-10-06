// claude---(diagnostico-batalhas)
// Um duelo da bancada (física pura ou com o Ajuste da variante, variantes.ts) medido pelo Coletor (metricas.ts). O mundo é
// montado como em bancada/duelo.ts (mesma ordem do PRNG). A rodada da tela, com CPU e relógio, é o tela.ts.
import { criarPrng } from '../../../core/prng.ts';
import { resultadoDaRodada } from '../../../game/placar.ts';
import type { Fato } from '../../../sim/comandos.ts';
import { enfileirar, passo, DT } from '../../../sim/mundo.ts';
import { criarMundoDeJogo } from '../../../regras/mundo.ts'; // claude---(a2-ganchos)
import type { Bancada } from '../../bancada/duelo.ts';
import { lancamento, perturbar } from '../../bancada/lancamentos.ts';
import { Coletor, comoAcabou, type Medida } from './metricas.ts';
import type { Ajuste } from './variantes.ts';

export type { Medida } from './metricas.ts';

export function medirDuelo(banc0: Bancada, a: string, b: string, semente: number, nome: string, aj: Ajuste, tetoS: number): Medida {
  const banc = aj.banc(banc0);
  const specs = [aj.spec(banc.spec(a)), aj.spec(banc.spec(b))] as const;
  const m = criarMundoDeJogo({ chao: banc.chao, beys: specs, semente, materiais: banc.materiais, arena: banc.arena, arcade: aj.regras });
  const prng = criarPrng(semente);
  ([0, 1] as const).forEach((lado) => {
    const p = perturbar(lancamento(specs[lado], lado, 'normal', banc.omegaLancador), prng);
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: lado, params: aj.lancar ? aj.lancar(p) : p });
  });
  const fatos: Fato[] = [], col = new Coletor();
  const teto = Math.round(tetoS / DT);
  let res = null;
  while (m.tick < teto && !res) {
    aj.antes?.(m);
    const novos = passo(m);
    fatos.push(...novos);
    col.observar(m, novos);
    if (novos.some((f) => f.tipo === 'saiu' || f.tipo === 'parou')) res = resultadoDaRodada(fatos, banc.regras);
  }
  const base = { a, b, semente, variante: nome, fim: res ? res.tick * DT : null, como: 'teto', perdedor: null as number | null };
  if (res) { base.como = comoAcabou(fatos, res.tick, res.finalizacao === 'empate'); base.perdedor = res.vencedor === null ? null : res.vencedor === 0 ? 1 : 0; }
  return col.fechar(m, base);
}
