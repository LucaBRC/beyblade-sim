// claude---(arcade-status)
// Os status do modo Arcade com o Atributos v3 (docs/agentes/nuvem/arcade-status-resultado.md, "modelo 2", que o v3 adotou). Só + − × ÷ (regra 7).
// claude---(opcoes-j) o toggle `arcade.status.modelo` (o modelo 1, a razão única, e o SPD pela ponta com a `marchar`) saiu: o v3 já usa o modelo 2
// e deixa o SPD neutro. Sem o v3, NADA aqui roda (modelo 0, a conta de antes).
//   ρ_i = o quanto o bey i apanha do bey j = 2·ATK_j/(ATK_j + DEF_i), a parcela do impulso: limitada em (0, 2) por construção.
//   dano de giro (arcade-jogo.ts): Δω_i = escalaDano·jn·rampa·ρ_i.
//   A perda física da batida (giroPancada) deixa de depender de ATK/DEF (arcade-contatos.ts): era a dupla contagem.
import type { RegrasArcade } from './arcade.ts';

export const modeloStatus = (r: RegrasArcade): number => (r.atributosV3 ? 2 : 0); // claude---(atributos-v3) claude---(opcoes-j)

/** ρ do dano de giro: o quanto um bey de ataque `atk` tira de um de defesa `def` (já com o multiplicador do golpe). Modelo 0: a razão de hoje. */
export function razaoDano(r: RegrasArcade, atk: number, def: number): number {
  return modeloStatus(r) === 2 ? (2 * atk) / (atk + def) : atk / def;
}

/**
 * Multiplicador do recuo (Δv horizontal do choque) do bey que apanha: com o v3 o recuo é físico (1); claude---(coice-base) com o ganho base g > 1, g no
 * passo do disparo (arcade-coice.ts). claude---(opcoes-j) o k por ATK/DEF (`arcade.atributos.coice`) saiu: com k = 0 a conta de antes,
 * clamp(g + k·(ρ − 1), max(0,5; g − 1), g + 1), dá g exato, e o ATK e a DEF não entram mais
 */
export function coiceStatus(r: RegrasArcade, dispara = true): number {
  const g = r.coiceBase ?? 1;
  return r.atributosV3 && g > 1 && dispara ? g : 1;
}
