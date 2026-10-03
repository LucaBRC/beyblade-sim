// claude---(quina-pontas)
// Malha de revolução sintética de uma ponta plana: face até `a`, quina de raio `rq` (tangente ao plano e à parede),
// parede vertical até `altura`. Só a superfície de baixo e a parede; unidade mm.
import type { Par } from '../../pipeline/quina/ajuste.ts';

/** Perfil (r, y): plano, arco de `nArco` pontos (0 = canto vivo cortado por uma corda) e parede. */
export function perfilSintetico(a: number, rq: number, nArco: number, altura = 3, nPlano = 8): Par[] {
  const p: Par[] = [];
  for (let i = 0; i <= nPlano; i++) p.push([(a * i) / nPlano, 0]);
  // arco com centro (a, rq): do ponto (a, 0) ao ponto (a + rq, rq)
  for (let i = 1; i <= nArco; i++) {
    const t = ((Math.PI / 2) * i) / (nArco + 1);
    p.push([a + rq * Math.sin(t), rq - rq * Math.cos(t)]);
  }
  p.push([a + rq, rq], [a + rq, altura]);
  return p;
}

/** Revolve o perfil em `n` fatias e devolve triângulos (9 números cada), com y deslocado por `y0` e o eixo em (cx, cz). */
export function revolver(perfil: readonly Par[], n = 96, y0 = 0, cx = 0, cz = 0): Float64Array {
  const t: number[] = [];
  const ponto = (r: number, y: number, i: number): number[] => [cx + r * Math.cos((2 * Math.PI * i) / n), y + y0, cz + r * Math.sin((2 * Math.PI * i) / n)];
  for (let k = 0; k + 1 < perfil.length; k++) {
    for (let i = 0; i < n; i++) {
      const a = ponto(perfil[k]![0], perfil[k]![1], i), b = ponto(perfil[k]![0], perfil[k]![1], i + 1);
      const c = ponto(perfil[k + 1]![0], perfil[k + 1]![1], i), d = ponto(perfil[k + 1]![0], perfil[k + 1]![1], i + 1);
      t.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
  }
  return Float64Array.from(t);
}
