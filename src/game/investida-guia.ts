// claude---(investida-guiada)
// A estocada teleguiada (pedido do dono, 04-10-2026): com `teleguiada` ligado, durante a ESTOCADA e até o 1º contato, um impulso a cada
// `guiaCadaS` vira a velocidade horizontal do bey para o rival (a mesma mira da direcaoInvestida, com a previsão). Velocidade desejada =
// alvo × max(|v|, impulso): a guia vira e repõe até o impulso, nunca acelera além da velocidade que o bey já tem; o |Δv| de cada impulso
// é no máximo guiaAceleracao × guiaCadaS, para o Desvio ainda escapar. Um comando a cada N ticks, não por tick: a fila é o replay.
// Desligada, nada sai (o hash e os replays de antes ficam iguais). Só + − × ÷ e raiz.
import { v } from '../core/vec3.ts';
import type { ComandoImpulso } from '../sim/comandos.ts';
import type { Foto, Lado, ParamsControles } from './controles-tipos.ts';
import { direcaoInvestida } from './golpes.ts';

/** O impulso da guia do `lado` no tick da foto, ou null (desligada, fora da cadência, no tick do começo, sem rival, Δv nulo).
 *  `inicio`: o tick em que a estocada começou (o do impulso de sempre). Quem chama garante a janela aberta e nenhum contato ainda. */
export function impulsoDaGuia(inicio: number, lado: Lado, foto: Foto, p: ParamsControles['investida']): ComandoImpulso | null {
  if (p.teleguiada < 0.5) return null;
  const n = Math.max(1, Math.round(p.guiaCadaS / foto.dt)), desde = foto.tick - inicio;
  if (desde <= 0 || desde % n !== 0) return null;
  const me = foto.corpos[lado], riv = foto.corpos[lado === 0 ? 1 : 0];
  if (!me.ativo || !riv.ativo) return null;
  const alvo = direcaoInvestida(me, riv, p);
  const vel = Math.sqrt(me.vx * me.vx + me.vz * me.vz), s = Math.max(vel, p.impulso);
  let dx = alvo[0] * s - me.vx, dz = alvo[1] * s - me.vz;
  const dv = Math.sqrt(dx * dx + dz * dz), teto = p.guiaAceleracao * n * foto.dt;
  if (dv < 1e-9) return null;
  if (dv > teto) { dx = (dx / dv) * teto; dz = (dz / dv) * teto; }
  if (dx === 0 && dz === 0) return null; // guiaAceleracao 0
  return { tick: foto.tick, tipo: 'impulso', corpo: lado, impulso: v(me.massa * dx, 0, me.massa * dz), custoGiro: 0 };
}
