// claude---(triangulo-tipos)
// Triângulo dos tipos pela física (toggle `arcade.triangulo.ligado`, desligado por padrão; sem ele nada aqui roda). Sem tabela de tipo:
// o dano de giro que o bey `alvo` toma do `atacante` cresce com a velocidade com que o atacante vinha para cima dele (a componente da
// velocidade, antes do solver, ao longo da linha dos centros): F = 1 + ganho · min(2, vAproximação / vRef). Quem corre (ponta plana,
// ATK alto) bate com mais força em quem está parado ou anda pouco; a DEF do alvo continua dividindo o dano (arcade-jogo.ts), então a
// defesa segura a aproximação e o stamina leve apanha. Só + − × ÷ e sqrt (regra 7).
import type { Corpo } from '../sim/corpo.ts';
import type { RegrasArcade } from './arcade.ts';
import type { EstadoGolpes } from './arcade-golpes.ts';

/** m/s: o fator satura em 2 vRef */
const SATURA = 2;

/** O multiplicador do dano que `alvo` toma de `atacante`: 1 desligado, sem a velocidade de antes do solver ou sem aproximação. */
export function fatorImpacto(r: RegrasArcade, g: EstadoGolpes, corpos: readonly Corpo[], atacante: number, alvo: number): number {
  const t = r.triangulo;
  const a = g.antes[atacante];
  if (!t || !a) return 1;
  const pa = corpos[atacante] as Corpo, pb = corpos[alvo] as Corpo;
  const dx = pb.p.x - pa.p.x, dz = pb.p.z - pa.p.z, d = Math.sqrt(dx * dx + dz * dz);
  if (d === 0) return 1;
  const c = (a.x * dx + a.z * dz) / d, x = c > 0 ? c / t.vRef : 0;
  return 1 + t.ganho * (x < SATURA ? x : SATURA);
}
