// claude---(crista-ressalto)
// A Tornado Ridge: relevo anelar que o mapa de altura do dump não traz. Entra somado na compilação do estádio.
import { relevoRessalto as relevoCore } from '../core/ressalto.ts'; // claude---(crista-normal) uma fórmula só

/** Ressalto: subida curta por dentro, descida longa por fora. Forma provável pela Beywiki (foto, diagrama), sem medida. */
export interface RessaltoMm {
  /** raio do pico da crista */
  readonly raio: number;
  /** altura do pico acima do chão */
  readonly altura: number;
  /** largura da subida, do lado do centro */
  readonly flancoDentro: number;
  /** largura da descida, do lado de fora; ≥ 1,5·altura/declive da tigela para não haver vale */
  readonly flancoFora: number;
}

/** Declive da tigela em r ≈ 125–137 mm (mm/mm; anéis do bb_1, pesquisa de 02-10). */
export const DECLIVE_TIGELA = 0.28;
/** Declive total máximo (descida do ressalto + tigela) que a ponta ainda toca a menos de 60° da vertical: normal.y > 0,5 ⇒ declive < √3. */
const DECLIVE_MAX_PONTA = Math.sqrt(3);

/**
 * As faixas do dado são acopladas: certas combinações dentro delas dão vale ou parede. Lança erro claro nelas.
 *  - fora: 1,5·A/w ≤ declive da tigela ⇒ sem vale atrás da crista;
 *  - dentro: 1,5·A/w + declive da tigela < √3 ⇒ a ponta toca a subida a menos de 60° da vertical.
 */
export function validarRessalto(c: RessaltoMm): void {
  const minFora = (1.5 * c.altura) / DECLIVE_TIGELA;
  const minDentro = (1.5 * c.altura) / (DECLIVE_MAX_PONTA - DECLIVE_TIGELA);
  if (c.flancoFora < minFora) throw new Error(
    `crista: flancoFora ${c.flancoFora} mm < ${minFora.toFixed(2)} mm (1,5·altura/0,28 para altura ${c.altura} mm): haveria vale atrás da crista`
  );
  if (c.flancoDentro <= minDentro) throw new Error(
    `crista: flancoDentro ${c.flancoDentro} mm ≤ ${
      minDentro.toFixed(2)
    } mm (1,5·altura/(√3 − 0,28) para altura ${c.altura} mm): a subida seria íngreme demais para a ponta`
  );
}

// claude---(crista-normal) o smoothstep 3s² − 2s³ (só + − × ÷) mora no core, com a derivada, para o chão
const tmp = { valor: 0, deriv: 0 };
/** Relevo em r (mesma unidade de c); a derivada fica no core, para o chão. */
export function relevoRessalto(r: number, c: RessaltoMm): number {
  return relevoCore(r, c, tmp).valor;
}
