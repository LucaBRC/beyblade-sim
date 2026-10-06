// claude---(lancamento-forca)
// A força de lançamento de cada lado e os comandos `lancar` da rodada. Com o toggle `arcade.lancador.ligado` desligado (padrão) a força é 1
// nos dois lados e o comando é o de antes (mesmo hash). A força escala o giro E a velocidade de saída (comForca). O jogador (lado 0, ou o
// lado que a CPU não joga) usa `arcade.lancador.forcaJogador` até a tela do mini-jogo existir; a CPU escolhe pelo tipo do bey e pelo nível
// (src/game/cpu-lancamento.ts). Os comandos ficam na fila do mundo, de onde `replayDaRodada` (rodada-replay.ts) os leva para o replay, que então reproduz a
// partida sem saber da força. claude---(replay-tela)

import type { ForcaDoLancamento } from '../../content/compilar-lancador.ts';
import { resolver } from '../../content/carregar.ts';
import type { Dados } from '../../content/carregar.ts';
import { criarPrng, proximo } from '../../core/prng.ts';
import type { Prng } from '../../core/prng.ts';
import { forcaDaCpu } from '../../game/cpu-lancamento.ts';
import type { BeySpec } from '../../sim/bey-spec.ts';
import type { Comando } from '../../sim/comandos.ts';
import { comForca, lancamento, perturbar } from '../bancada/lancamentos.ts';

/** a força de cada lado: [1, 1] sem `f` (`arcade.lancador` da rodada). `cpu`: que lados a CPU joga (ausente = nenhum). O sorteio da CPU sai de um PRNG
 * próprio (`semente` + constante): nunca consome o da rodada, então ligar a força não muda a mira sorteada. */
export function forcasDaRodada(
  dados: Dados, f: ForcaDoLancamento | undefined, ids: readonly [string, string], semente: number, cpu?: readonly [boolean, boolean]
): readonly [number, number] {
  if (!f?.ligado) return [1, 1]; // sem a força na camada arcade da rodada (desligada, Realista ou física pura)
  const prng = criarPrng(semente + 4177);
  const nivel = dados.controles ? resolver(dados.controles.cpu.nivel, 'controles.cpu.nivel', dados.tuning) : 0;
  const lado = (i: 0 | 1): number => {
    const sorteio = proximo(prng); // um por lado, aconteça o que acontecer
    return cpu?.[i] ? forcaDaCpu(dados.beys.get(ids[i])?.tipo ?? 'equilibrio', nivel, f.min, f.max, sorteio) : f.jogador;
  };
  return [lado(0), lado(1)];
}

/** Os comandos `lancar` do tick 0, na ordem da bancada (lado 0, lado 1): estilo normal, perturbado pelo `prng` e depois escalado pela força.
 * claude---(fonte-unica) NÃO é a `comandosDeLancamento` da bancada (src/tools/bancada/duelo.ts: estilos, `perturbar` opcional, PRNG próprio da
 * semente, sem força). Com forças [1, 1] e `criarPrng(semente)` recém-criado saem os mesmos comandos, bit a bit (comForca(p, 1) devolve p). */
export function comandosDeLancamento(specs: readonly [BeySpec, BeySpec], omegaLancador: number, forcas: readonly [number, number], prng: Prng): Comando[] {
  return specs.map((spec, lado) => ({
    tick: 0, tipo: 'lancar' as const, corpo: lado,
    params: comForca(perturbar(lancamento(spec, lado as 0 | 1, 'normal', omegaLancador), prng), forcas[lado as 0 | 1]),
  }));
}
