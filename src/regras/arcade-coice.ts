// claude---(coice-base)
// Ganho base do coice (`arcade.atributos.coiceBase` = g; 1 ou ausente = desligado = o jogo de hoje, e então NADA aqui roda; só vale com o v3).
// Com g > 1, todo choque bey × bey multiplica o Δv horizontal do bey por g (coiceStatus em arcade-status.ts). claude---(opcoes-j) o kA por ATK/DEF
// (`arcade.atributos.coice`) saiu: era f = clamp(g + kA·(ρ − 1), max(0,5; g − 1), g + 1), e com kA = 0 (o padrão) já dava g.
// O fator vale UMA vez por impacto, não a cada passo de contato (a moagem não empurra de novo): só no 1º passo em que o par tem impulso
// normal > 0. O par rearma depois de `coiceRearme` passos seguidos sem impulso. Só dispara se a velocidade relativa horizontal de
// aproximação dos centros, ANTES do solver, for ≥ `coiceVmin` (m/s). O 1º passo de um impacto lento gasta o disparo sem efeito: o
// contato lento não "guarda" o coice para depois. Estado por par (i·n + j), em EstadoGolpes.coiceTrava (0 = armado; k > 0 = k − 1 passos
// sem impulso desde o último com impulso). Fora do disparo, o fator é 1 (sem salto entre g = 1 e g = 1,01). Só + − × ÷ e sqrt (regra 7).
import type { Corpo } from '../sim/corpo.ts';
import type { RegrasArcade } from './arcade.ts';
import type { EstadoGolpes } from './arcade-golpes.ts';
import type { ParComImpulso } from './arcade-jogo.ts';

/** passos sem impulso para o par rearmar (padrão; faixa 1–60) */
export const COICE_REARME = 6;
/** m/s: velocidade de aproximação mínima para disparar (padrão; faixa 0–3) */
export const COICE_VMIN = 0.3;

/** Velocidade de aproximação dos centros (m/s, horizontal, positiva se estão se aproximando) com a velocidade de antes do solver. 0 sem ela. */
// claude---(atributos-v4) exportada para o teste de consistência do T1 (o v_ap do parBeys = o deste g.antes no mesmo tick)
export function aproximacao(g: EstadoGolpes, corpos: readonly Corpo[], i: number, j: number): number {
  const a = g.antes[i], b = g.antes[j], pi = corpos[i] as Corpo, pj = corpos[j] as Corpo;
  if (!a || !b) return 0;
  const dx = pj.p.x - pi.p.x, dz = pj.p.z - pi.p.z, d = Math.sqrt(dx * dx + dz * dz);
  return d === 0 ? 0 : ((a.x - b.x) * dx + (a.z - b.z) * dz) / d;
}

/**
 * Atualiza o estado de todos os pares e devolve as chaves (i·n + j) dos que disparam neste passo; `null` com g ≤ 1 (nada a fazer: o coice de
 * hoje, a cada passo). Depois do solver, com os pares e impulsos dele.
 */
export function disparosCoice(
  r: RegrasArcade, g: EstadoGolpes, corpos: readonly Corpo[], pares: readonly ParComImpulso[], impulsos: readonly number[]
): ReadonlySet<number> | null {
  // só com o v3 (é lá que o coiceStatus lê o g); claude---(atributos-v4) ou com o v4, que usa o disparo para o T1, com o vmin dele (= vRef)
  if (!r.atributosV3 || !((r.coiceBase ?? 1) > 1 || r.v4)) return null;
  const n = corpos.length, rearme = r.coiceRearme ?? COICE_REARME, vmin = r.v4 ? r.v4.choque.vmin : r.coiceVmin ?? COICE_VMIN;
  const tocam = new Set<number>(), disparam = new Set<number>();
  for (const p of pares) {
    let jn = 0;
    for (let k = p.inicio; k < p.fim; k++) jn += impulsos[k] as number;
    if (jn <= 0) continue;
    const chave = p.i * n + p.j;
    tocam.add(chave);
    if (g.coiceTrava[chave] === 0 && aproximacao(g, corpos, p.i, p.j) >= vmin) disparam.add(chave);
  }
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const chave = i * n + j, b = g.coiceTrava[chave] as number;
      if (tocam.has(chave)) g.coiceTrava[chave] = 1;
      else if (b > 0) g.coiceTrava[chave] = b >= rearme ? 0 : b + 1;
    }
  }
  return disparam;
}

/** O par (i, j) dispara o fator base neste passo? Sem o ganho base (`null`), sim: o coice de hoje. */
export const dispara = (d: ReadonlySet<number> | null, n: number, i: number, j: number): boolean => d === null || d.has(i * n + j);

/** O estado do coice no hash: vazio com todos os pares armados (a coiceBase desligada nunca sai disso). Marcado com −22. */
export const numerosCoice = (trava: readonly number[]): number[] => (trava.some((b) => b !== 0) ? [-22, ...trava] : []);
