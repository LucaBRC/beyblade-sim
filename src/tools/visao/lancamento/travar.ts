// claude---(tela-lancamento)
// Troca, numa rodada que ainda não andou (tick 0), a força de lançamento de cada lado pela que o jogador travou na barra.
// Refaz os comandos `lancar` com o mesmo PRNG da rodada (a mesma perturbação de posição e direção, só a força muda): é o que o
// replay guarda. O lado sem escolha (a CPU) mantém a força que `forcasDaRodada` deu a ele. Nada em batalha.ts: a rodada nasce
// como sempre e a barra decide a força antes do 1º tick.
import { criarPrng } from '../../../core/prng.ts';
import type { ForcaDoLancamento } from '../../../content/compilar-lancador.ts';
import { enfileirar } from '../../../sim/mundo.ts';
import type { Contexto, Rodada } from '../batalha.ts';
import { comandosDeLancamento, forcasDaRodada } from '../forca-rodada.ts';

/**
 * `escolhidas`: a força travada de cada lado (undefined = não escolheu: fica a da camada arcade, a da CPU ou a do slider).
 * Devolve a força final dos dois lados. Só vale com a rodada no tick 0 (senão os comandos de lançamento já passaram).
 */
export function travarForcas(
  r: Rodada, ctx: Contexto, lancador: ForcaDoLancamento | undefined, ids: readonly [string, string], cpu: readonly [boolean, boolean] | undefined,
  escolhidas: readonly [number | undefined, number | undefined],
): readonly [number, number] {
  if (r.mundo.tick !== 0) throw new Error(`a força só se troca antes do 1º tick (a rodada está no ${r.mundo.tick})`);
  const base = forcasDaRodada(ctx.dados, lancador, ids, r.semente, cpu);
  const final: readonly [number, number] = [escolhidas[0] ?? base[0], escolhidas[1] ?? base[1]];
  const fila = r.mundo.fila;
  for (let i = fila.length - 1; i >= 0; i--) if (fila[i]!.tipo === 'lancar' && fila[i]!.tick === 0) fila.splice(i, 1);
  for (const c of comandosDeLancamento(r.specs, ctx.omegaLancador, final, criarPrng(r.semente))) enfileirar(r.mundo, c);
  return final;
}
