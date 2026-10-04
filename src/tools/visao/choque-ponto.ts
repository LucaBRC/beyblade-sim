// claude---(debug-c) ponto e normal do choque quando o contato recalculado depois do passo já sumiu (os beys se
// separaram no próprio tick: é o caso das pancadas fortes, que antes ficavam sem som e sem efeito)
import type { Vec3 } from '../../core/vec3.ts';
import type { Corpo } from '../../sim/corpo.ts';
import { tamanhoDe } from '../../sim/contato-beys.ts';

/** Na borda de `a` sobre a reta dos centros; normal de b para a (a mesma convenção do contato). */
export function pontoDeReserva(a: Corpo, b: Corpo): { ponto: Vec3; normal: Vec3 } {
  const dx = a.p.x - b.p.x, dz = a.p.z - b.p.z, d = Math.hypot(dx, dz) || 1;
  const normal = { x: dx / d, y: 0, z: dz / d };
  const ra = tamanhoDe(a).raio, rb = tamanhoDe(b).raio, t = rb / (ra + rb || 1);
  const ponto = { x: b.p.x + dx * t, y: (a.p.y + b.p.y) / 2, z: b.p.z + dz * t };
  return { ponto, normal };
}
