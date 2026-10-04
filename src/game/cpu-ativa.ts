// claude---(batalha-ativa)
// A CPU usa as propostas A e C (arquivo novo: o cpu-esperta.ts é de outra sessão): o toque da Investida em duas fases e o Inclinar.
// Sem sorteio (não toca o PRNG da CPU: o hash dos replays de antes fica igual). O toque sai quando a reação do nível passou desde o começo da
// estocada (a decisão é de `tentarToque`: cone, barra, teleguiada). O Inclinar leva a CPU para o centro quando passa de `desvio.bordaFracao` do raio.
import type { EstadoInvestida } from './investida.ts';
import type { Foto, Lado, ParamsControles } from './controles-tipos.ts';
import { orbitaLigada, type Sentido } from './orbita.ts';

/** A CPU pede o toque agora? `reacaoTicks`: o tempo de reação (a cadência da CPU) em ticks. */
export const cpuToca = (e: EstadoInvestida | null, foto: Foto, reacaoTicks: number): boolean =>
  e !== null && e.fase === 'investindo' && !e.toque && foto.tick - e.inicio >= reacaoTicks;

/** O sentido do Inclinar da CPU: para o centro quando está além da fração da borda; senão solta. */
export function sentidoDaCpu(lado: Lado, foto: Foto, p: ParamsControles): Sentido {
  const me = foto.corpos[lado];
  if (!orbitaLigada(p) || !me.ativo) return 0;
  return Math.sqrt(me.x * me.x + me.z * me.z) > p.desvio.bordaFracao * foto.raioFora ? -1 : 0;
}
