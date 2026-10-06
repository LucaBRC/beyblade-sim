// claude---(ima-centro)
// "Ímã do centro" (queixa do dono, 04-10-2026: o L-Drago de ponta plana corre colado na borda e sai do estádio girando
// com tudo). Força horizontal que puxa cada bey ativo para o centro do estádio. Contrato dos números: arcade.ts (ImaCentro).
//   a = k · s² · (1 + v_t/v_ref),  s = clamp((r/R − r0)/(1 − r0), 0, 1),  Δv = a·dt para o centro (F = m·a, a massa some)
// - r: distância horizontal ao centro; R: `arena.raioFora` (a face de fora da parede + a margem); r0 (`inicio`): fração de R
//   abaixo da qual não há força. No meio do estádio a força é zero, então quem luta no centro não é freado.
// - v_t: a parte da velocidade horizontal que roda em volta do centro (|v × r̂|): é o que mantém o bey colado na borda
//   (a curva), e por isso a força cresce com ela. Quem sobe a parede de frente (v_t ≈ 0) só sente o termo s².
// - Só quem está ativo e dentro (`fora`: quem já saiu na pós-rodada não é puxado de volta). Sem arena ou sem `imaCentro`, nada.
// Sem trigonometria (regra 7): só + − × ÷ e sqrt. Sem estado entre ticks, então nada entra no hash além dos números (arcade.ts).
import { v } from '../core/vec3.ts';
import type { Corpo } from '../sim/corpo.ts';
import type { Arena } from '../sim/arena.ts';
import type { RegrasArcade } from './arcade.ts';

/** m/s²: a aceleração que o ímã dá a um corpo em (x, z) com a velocidade horizontal (vx, vz); 0 se não há ímã, arena ou força. */
export function aceleracaoDoIma(r: RegrasArcade, arena: Arena | null, x: number, z: number, vx: number, vz: number): number {
  const ima = r.imaCentro;
  if (!ima || !arena) return 0;
  const d = Math.sqrt(x * x + z * z);
  const s = Math.min(1, (d / arena.raioFora - ima.inicio) / (1 - ima.inicio));
  if (!(s > 0)) return 0;
  const vt = Math.abs(vx * z - vz * x) / d; // d > 0 aqui: s > 0 exige d > inicio·R ≥ 0
  return ima.aceleracao * s * s * (1 + vt / ima.vReferencia);
}

/** Aplica o ímã nos beys ativos (junto da gravidade, antes dos contatos). `fora`: corpos que saíram (pós-rodada). */
export function imaDoCentro(corpos: readonly Corpo[], r: RegrasArcade, arena: Arena | null, fora: ReadonlyMap<number, number>, dt: number): void {
  if (!r.imaCentro || !arena || r.imaCentro.aceleracao === 0) return;
  corpos.forEach((c, i) => {
    if (!c.ativo || fora.has(i)) return;
    const a = aceleracaoDoIma(r, arena, c.p.x, c.p.z, c.v.x, c.v.z);
    if (a === 0) return;
    const d = Math.sqrt(c.p.x * c.p.x + c.p.z * c.p.z), k = (a * dt) / d;
    c.v = v(c.v.x - k * c.p.x, c.v.y, c.v.z - k * c.p.z);
  });
}
