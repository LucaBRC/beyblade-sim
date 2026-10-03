// claude---(sistema-4d)
// Frame que gira solto (Diablo no Ultimate Balance): aproximação sem estado. O frame livre gira com a batida em vez de
// passar ao corpo o tranco tangente, então o atrito do choque bey × bey nos ângulos de metal desse bey é escalado
// (BeySpec.escalaAtritoMetal, faixa `design` no dado). A normal (e a restituição) não muda: o frame ainda empurra.
// Sem o campo nos dois beys, devolve o atrito do par sem conta nenhuma (os replays de hoje não mudam).
import type { Material } from './bey-spec.ts';
import type { Corpo } from './corpo.ts';

/** O atrito do par, com a escala do frame livre de cada lado cujo material no ponto é metal. `ma` é de `a`, `mb` de `b`. */
export function atritoComFrame(atrito: number, a: Corpo, ma: Material, b: Corpo, mb: Material): number {
  const ea = a.spec.escalaAtritoMetal, eb = b.spec.escalaAtritoMetal;
  if (ea === undefined && eb === undefined) return atrito;
  let k = atrito;
  if (ea !== undefined && ma === 'metal') k *= ea;
  if (eb !== undefined && mb === 'metal') k *= eb;
  return k;
}
