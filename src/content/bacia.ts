// claude---(bacia-bb10)
// Rebaixo central do BB-10: a malha do dump achatou o centro num disco plano (11,36 mm de r = 0 a ~91 mm), onde um bey
// parado fica em equilíbrio em qualquer ponto. O estádio real é uma tigela moldada: o centro puxa. Entra somado na
// compilação, como a crista; só + − × ÷ (regra 7).

/** Rebaixo de revolução, mesma unidade em tudo (mm na compilação). */
export interface BaciaMm {
  /** raio onde o rebaixo acaba (zero em r ≥ raio) */
  readonly raio: number;
  /** quanto o centro desce */
  readonly profundidade: number;
  /** raio do disco plano do mapa (onde a rampa existente começa) */
  readonly raioDisco: number;
}

/**
 * Forma: Δ(r) = −D·(1 − u²)², u = r/R. Δ'(r) = 4·D·u·(1 − u²)/R ≥ 0: a altura só cresce com r (sem vale), a
 * inclinação é 0 no centro (puxão ∝ r perto do meio, como numa parábola) e volta a 0 em r = R (C1 na emenda).
 * Pico da inclinação em u = 1/√3: 4·D/R·(1/√3)·(2/3) = 1,54·D/R.
 */
export function relevoBacia(r: number, b: BaciaMm): number {
  if (r >= b.raio) return 0;
  const u = r / b.raio, s = 1 - u * u;
  return -b.profundidade * s * s;
}

/** Inclinação média (mm/mm) do rebaixo entre r1 e r2: (Δ(r2) − Δ(r1))/(r2 − r1). */
export function declivMedioBacia(r1: number, r2: number, b: BaciaMm): number {
  return (relevoBacia(r2, b) - relevoBacia(r1, b)) / (r2 - r1);
}

/** Alvo do dono: inclinação média em r = 50–90 mm entre ~1° e ~4° (tan 1° = 0,01746; tan 4° = 0,06993). */
const DECLIVE_MEDIO = { min: 0.01746, max: 0.06993 };
/** Declive da rampa existente logo depois do disco (10,6°, medido: src/tools/diag/bacia/perfil.ts). */
export const DECLIVE_RAMPA = 0.187;
/** O rebaixo passa da quina do disco com folga: com R ≤ disco sobraria um anel plano entre R e a rampa (o defeito de volta). */
const FOLGA_DISCO = 5;

/**
 * Faixas acopladas (raio × profundidade, e o raio da crista): lança erro claro nas combinações ruins.
 *  - raio ≥ raioDisco + 5 mm: sem anel plano entre o fim do rebaixo e a rampa;
 *  - raio ≤ início da subida da crista: o rebaixo não mexe na Tornado Ridge;
 *  - pico da inclinação (1,54·D/R) ≤ a rampa (10,6°): o centro não fica mais íngreme que a rampa;
 *  - inclinação média em r = 50–90 mm entre 1° e 4°.
 */
export function validarBacia(b: BaciaMm, inicioCrista = Infinity): void {
  if (b.raio < b.raioDisco + FOLGA_DISCO) throw new Error(
    `bacia: raio ${b.raio} mm < disco ${b.raioDisco} + ${FOLGA_DISCO} mm: sobraria um anel plano antes da rampa`
  );
  if (b.raio > inicioCrista) throw new Error(`bacia: raio ${b.raio} mm passa do início da crista (${inicioCrista} mm)`);
  const pico = (4 * b.profundidade * (2 / 3)) / (b.raio * 1.7320508075688772);
  if (pico > DECLIVE_RAMPA) throw new Error(`bacia: inclinação de pico ${pico.toFixed(3)} > rampa ${DECLIVE_RAMPA}: o centro ficaria mais íngreme que a rampa`);
  const m = declivMedioBacia(50, 90, b);
  if (m < DECLIVE_MEDIO.min || m > DECLIVE_MEDIO.max) throw new Error(
    `bacia: inclinação média em r = 50–90 mm de ${m.toFixed(4)} fora de [${DECLIVE_MEDIO.min}, ${DECLIVE_MEDIO.max}] (1° a 4°)`
  );
}
