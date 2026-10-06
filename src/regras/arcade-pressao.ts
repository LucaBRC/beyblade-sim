// claude---(triangulo-tipos-2)
// Duas regras do triângulo dos tipos, cada uma atrás de chave própria (`arcade.triangulo.pressao`, `.desgaste`; 0 = desligada, e então NADA aqui roda).
// Sem tabela de tipo nem nome de bey: só ATK/DEF por corpo, velocidades de antes do solver e contatos. Só + − × ÷ e sqrt (regra 7).
// - pressão (ganho, janela s): cada corpo guarda `pressao` = choques que ELE tomou nos últimos `janela` s (cada choque novo soma 1; cai linear
//   a 1/janela por s; um choque novo = o corpo não estava em contato no tick anterior). O dano de giro que ele toma ×(1 + ganho·min(TETO, pressão
//   de antes deste choque)): o ataque que bate de novo e de novo fura a DEF alta, e quem só apanha de leve, não. Estado por corpo, entra no hash.
// - desgaste (fração de danoEscala): contato lento/raso (aproximação relativa ao longo da linha dos centros < vRef) tira giro de CADA lado:
//   desgaste · danoEscala · jn · rampa · DEF própria · (1 − min(1, aproximação/vRef)). Quem empurra sem acertar (DEF alta, contato longo)
//   paga; quem bate de frente (aproximação ≥ vRef) não paga nada. Sem estado.
import type { Corpo } from '../sim/corpo.ts';
import type { RegrasArcade } from './arcade.ts';
import type { EstadoGolpes } from './arcade-golpes.ts';

/** choques: a pressão satura aqui */
const TETO = 3;
/** tick fictício de "nunca houve choque" (longe o bastante para o 1º choque contar como novo) */
export const NUNCA = -1000;

export interface EstadoPressao { readonly pressao: number[]; readonly ultimo: number[] }
export const novoEstadoPressao = (n: number): EstadoPressao => ({ pressao: new Array<number>(n).fill(0), ultimo: new Array<number>(n).fill(NUNCA) });

/** O estado no hash (com a pressão ligada): −15 já marca as regras em arcade.ts; aqui vão a pressão e o último choque de cada corpo. */
export const numerosPressao = (r: RegrasArcade, p: EstadoPressao): number[] => (r.triangulo?.pressao ? [...p.pressao, ...p.ultimo] : []);

/** Começo do tick: a pressão de todos cai 1/janela por s. */
export function esfriar(r: RegrasArcade, p: EstadoPressao, dt: number): void {
  const t = r.triangulo;
  if (!t?.pressao || !t.janela) return;
  for (let i = 0; i < p.pressao.length; i++) { const x = (p.pressao[i] as number) - dt / t.janela; p.pressao[i] = x > 0 ? x : 0; }
}

/** O multiplicador do dano que o corpo i toma neste choque (pressão de ANTES dele). 1 sem a regra. */
export function fatorPressao(r: RegrasArcade, p: EstadoPressao, i: number): number {
  const t = r.triangulo, x = p.pressao[i] as number;
  return t?.pressao ? 1 + t.pressao * (x < TETO ? x : TETO) : 1;
}

/** Depois de aplicar o dano deste choque: o corpo i soma 1 se o choque é novo (não estava em contato no tick anterior). */
export function registrarChoque(r: RegrasArcade, p: EstadoPressao, i: number, tick: number): void {
  if (!r.triangulo?.pressao) return;
  if (tick - (p.ultimo[i] as number) > 1) p.pressao[i] = (p.pressao[i] as number) + 1;
  p.ultimo[i] = tick;
}

/**
 * Quanto do desgaste cabe neste par: 1 − min(1, aproximação/vRef), com a aproximação relativa de antes do solver (≤ 0 = separando: 1). 0 sem a regra ou sem a
 * velocidade de antes.
 */
export function lentidao(r: RegrasArcade, g: EstadoGolpes, corpos: readonly Corpo[], i: number, j: number): number {
  const t = r.triangulo, a = g.antes[i], b = g.antes[j];
  if (!t?.desgaste || !a || !b) return 0;
  const pi = corpos[i] as Corpo, pj = corpos[j] as Corpo, dx = pj.p.x - pi.p.x, dz = pj.p.z - pi.p.z, d = Math.sqrt(dx * dx + dz * dz);
  if (d === 0) return 0;
  const c = ((a.x - b.x) * dx + (a.z - b.z) * dz) / d, x = c > 0 ? c / t.vRef : 0;
  return 1 - (x < 1 ? x : 1);
}
