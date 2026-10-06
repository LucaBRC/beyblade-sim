// claude---(arcade-status)
// Protótipo dos status do modo Arcade (docs/agentes/nuvem/arcade-status-resultado.md), atrás de `statusModelo` (arcade.status.modelo:
// 0 ou ausente = hoje, e então NADA aqui roda; 1 e 2 = as duas soluções prototipadas). Só + − × ÷ e sqrt (regra 7).
// O que o dono pediu: STA dura mais; DEF reduz o dano e o recuo (recoil) que o bey toma; ATK aumenta os dois no adversário; SPD vem da ponta.
//   ρ_i = o quanto o bey i apanha do bey j. Modelo 1: ρ = ATK_j/DEF_i (a razão de hoje, mas contada UMA vez por batida).
//   Modelo 2: ρ = 2·ATK_j/(ATK_j + DEF_i), a parcela do impulso: limitada em (0, 2) por construção (1,6 × 0,6 dá 1,45; hoje, 2,67).
//   dano de giro (arcade-jogo.ts): Δω_i = escalaDano·jn·rampa·ρ_i, como hoje.
//   recuo (arcade-jogo.ts, aplicarCoice): o Δv horizontal que o choque deu ao bey i × coice_i. Modelo 1: √ρ em [0,6; 1,6]; modelo 2: ρ em [0,5; 1,8].
//   A perda física da batida (giroPancada) deixa de depender de ATK/DEF nos dois modelos (arcade-contatos.ts): é a dupla contagem de hoje.
// SPD (0,6–1,6, content/atributos-status.ts) age por `marchar`: v̇ = λ·(SPD − 1)·v na horizontal, com v ≤ V_TETO ao acelerar.
import { v } from '../core/vec3.ts';
import type { Corpo } from '../sim/corpo.ts';
import type { RegrasArcade } from './arcade.ts';

/** 1/s: a taxa de crescimento da velocidade horizontal por unidade de (SPD − 1); com SPD 1,6 a velocidade sobe 30% por segundo */
export const LAMBDA_SPD = 0.5;
/** m/s: a marcha não acelera acima disto (o L-Drago de borda já corre a 0,9–1,9 m/s sozinho; a marcha só freia abaixo de SPD 1) */
export const V_TETO = 1.5;

export const modeloStatus = (r: RegrasArcade): number => r.atributosV3 ? 2 : r.statusModelo ?? 0; // claude---(atributos-v3) dano e giroPancada corrigidos

const entre = (x: number, a: number, b: number): number => (x < a ? a : x > b ? b : x);

/** ρ do dano de giro: o quanto um bey de ataque `atk` tira de um de defesa `def` (já com o multiplicador do golpe). Modelo 0: a razão de hoje. */
export function razaoDano(r: RegrasArcade, atk: number, def: number): number {
  return modeloStatus(r) === 2 ? (2 * atk) / (atk + def) : atk / def;
}

/** Multiplicador do recuo (Δv horizontal do choque) do bey que apanha: 1 no modelo 0. */
export function coiceStatus(r: RegrasArcade, atk: number, def: number, dispara = true): number {
  // claude---(coice-v3) com o v3 o recuo é físico (1); com `coiceAtributos` k > 0: 1 + k·(ρ − 1), ρ = 2·ATK/(ATK+DEF), preso em [0,5; 1,8]
  // claude---(atributos-v3) seção 4
  if (r.atributosV3) {
    const k = r.coiceAtributos ?? 0, g = r.coiceBase ?? 1;
    // claude---(coice-base) g > 1 no passo do disparo (arcade-coice.ts): f = clamp(g + k·(ρ − 1), max(0,5; g − 1), g + 1); fora dele, a fórmula do k de hoje
    if (g > 1 && dispara) return entre(g + k * (razaoDano(r, atk, def) - 1), g - 1 > 0.5 ? g - 1 : 0.5, g + 1);
    return k > 0 ? entre(1 + k * (razaoDano(r, atk, def) - 1), 0.5, 1.8) : 1;
  }
  const m = modeloStatus(r);
  if (m === 0) return 1;
  const rho = razaoDano(r, atk, def);
  return m === 1 ? entre(Math.sqrt(rho), 0.6, 1.6) : entre(rho, 0.5, 1.8);
}

/** A marcha do SPD, com a gravidade (antes dos contatos): sem `statusModelo` ou sem `spd` por corpo, nada. `fora`: corpos que saíram (pós-rodada). */
export function marchar(corpos: readonly Corpo[], r: RegrasArcade, fora: ReadonlyMap<number, number>, dt: number): void {
  if (r.atributosV3) return; // claude---(atributos-v3) SPD neutro mesmo se status.modelo estiver ligado
  if (modeloStatus(r) === 0 || !r.corpos) return;
  corpos.forEach((c, i) => {
    const spd = r.corpos?.[i]?.spd;
    if (!c.ativo || fora.has(i) || spd === undefined || spd === 1) return;
    const k = LAMBDA_SPD * (spd - 1) * dt, vh = Math.sqrt(c.v.x * c.v.x + c.v.z * c.v.z);
    if (vh === 0) return;
    // freia (k < 0) sem passar de zero; acelera (k > 0) até V_TETO, sem tirar o que o bey já tem acima dele
    const novo = vh * (1 + k); // claude---(arcade-status) só ternários no laço (contrato: + − × ÷ e sqrt)
    const alvo = k < 0 ? (novo > 0 ? novo : 0) : vh >= V_TETO ? vh : novo < V_TETO ? novo : V_TETO;
    const f = alvo / vh;
    c.v = v(c.v.x * f, c.v.y, c.v.z * f);
  });
}
