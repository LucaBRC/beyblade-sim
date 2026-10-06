// claude---(batalha-ativa)
// Proposta A, a Investida em duas fases (arcade-ativo-resultado.md §2A), com `investida.duasFases` ligado:
//  1. a PREPARAÇÃO segue o rival (a mira é refeita a cada tick) até os últimos `travaS` s, quando trava: é o aviso que o rival lê;
//  2. a ESTOCADA ganha UM toque (tecla A / Num 4): se o rival saiu do cone da mira (cos < `coneCos`), gasta `toqueCusto` de barra e gira a
//     velocidade do bey em direção ao rival, até o ângulo de sen = `toqueSen` (20°). Um segundo impulso lateral, na fila: o replay o reproduz.
// Com a teleguiada ligada, a estocada já segue o rival: o toque fica recusado (sem custo) e só a preparação segue. Desligado: nada muda.
// O giro é pelo seno (constante do tuning) e o cosseno sai da raiz: nenhuma trigonometria no laço. Só + − × ÷ e raiz.
import { v } from '../core/vec3.ts';
import type { ComandoImpulso } from '../sim/comandos.ts';
import type { EstadoInvestida } from './investida.ts';
import type { Foto, Lado, ParamsControles } from './controles-tipos.ts';
import { direcaoInvestida, type V2 } from './golpes.ts';

type PI = ParamsControles['investida'];
export const duasFases = (p: PI): boolean => p.duasFases >= 0.5;

/** A mira da preparação neste tick: refeita até `travaS` antes do fim da preparação, depois a que já estava (travada). */
export function miraSeguida(e: EstadoInvestida, lado: Lado, foto: Foto, p: PI): V2 {
  const me = foto.corpos[lado], riv = foto.corpos[lado === 0 ? 1 : 0];
  if (!duasFases(p) || !riv.ativo || foto.tick >= e.fim - Math.max(1, Math.round(p.travaS / foto.dt))) return e.mira;
  return direcaoInvestida(me, riv, p);
}

export interface Toque { readonly estado: EstadoInvestida; readonly comandos: ComandoImpulso[]; readonly custo: number }
/** O resultado do pedido de toque: o novo estado, o impulso e o custo de barra, ou o motivo da recusa. */
export type ResultadoToque = Toque | { readonly motivo: string };

export function tentarToque(e: EstadoInvestida, lado: Lado, foto: Foto, p: PI, barra: number): ResultadoToque {
  const me = foto.corpos[lado], riv = foto.corpos[lado === 0 ? 1 : 0];
  if (!duasFases(p)) return { motivo: 'duas fases desligada' };
  if (e.fase !== 'investindo' || e.contato || foto.tick <= e.inicio) return { motivo: 'só na estocada, antes do 1º contato' };
  if (e.toque) return { motivo: 'toque já usado' };
  if (p.teleguiada >= 0.5) return { motivo: 'a teleguiada já segue o rival' };
  if (!me.ativo || !riv.ativo) return { motivo: 'sem rival' };
  if (barra < p.toqueCusto - 1e-9) return { motivo: 'sem energia' };
  const alvo = direcaoInvestida(me, riv, p), m = e.mira;
  const cos = m[0] * alvo[0] + m[1] * alvo[1], cruz = m[0] * alvo[1] - m[1] * alvo[0];
  if (cos >= p.coneCos) return { motivo: 'rival dentro do cone' };
  const s = p.toqueSen, c = Math.sqrt(Math.max(0, 1 - s * s)), lado1 = cruz >= 0 ? 1 : -1;
  // dentro de 20°: aponta para ele; senão, gira 20°
  const nova: V2 = cos > 0 && Math.abs(cruz) <= s ? alvo : [m[0] * c - m[1] * s * lado1, m[1] * c + m[0] * s * lado1];
  const vel = Math.sqrt(me.vx * me.vx + me.vz * me.vz), sp = Math.max(vel, p.impulso);
  const dx = nova[0] * sp - me.vx, dz = nova[1] * sp - me.vz;
  const cmd: ComandoImpulso = { tick: foto.tick, tipo: 'impulso', corpo: lado, impulso: v(me.massa * dx, 0, me.massa * dz), custoGiro: 0 };
  return { estado: { ...e, mira: nova, toque: true }, comandos: [cmd], custo: p.toqueCusto };
}
