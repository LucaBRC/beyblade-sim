// claude---(diag-rf)
// O rastreio do diagnóstico mede a mesma corrida que a fidelidade (hash igual ao rodarSolo) e a
// decomposição dos impulsos fecha: nos ticks só com a ponta, jn·n + J_t = m·(Δv + g·dt).
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada } from '../../src/tools/bancada/duelo.ts';
import { rastrearSolo } from '../../src/tools/diag/corrida.ts';

const banc = criarBancada(await carregarDadosNode());

describe('diag-rf: rastreio', () => {
  it('Pegasus de 1,0 a 1,2 s: hash igual ao rodarSolo e o impulso da ponta fecha com Δv', () => {
    const r = rastrearSolo(banc, 'storm-pegasus-105rf', 1, 2000, 2400);
    expect(r.mesmoHash).toBe(true);
    expect(r.ticks).toHaveLength(400);
    const m = banc.spec('storm-pegasus-105rf').massa;
    let conferidos = 0;
    for (let i = 0; i + 1 < r.ticks.length; i++) {
      const k = r.ticks[i]!, prox = r.ticks[i + 1]!;
      if (!k.ponta || k.roda || k.ponta.imp.jn <= 0) continue;
      const { imp } = k.ponta;
      // v não muda entre o fim do passo e o começo do próximo; a gravidade é vertical e fica fora da projeção
      const J = { x: imp.normal.x * imp.jn + imp.Jt.x, z: imp.normal.z * imp.jn + imp.Jt.z };
      const rh = Math.hypot(k.p.x, k.p.z), th = { x: -k.p.z / rh, z: k.p.x / rh };
      const dvt = (J.x * th.x + J.z * th.z) / m;
      expect(Math.abs(projetar(prox, th) - projetar(k, th) - dvt)).toBeLessThan(1e-9);
      conferidos++;
    }
    expect(conferidos).toBeGreaterThan(20);
  });
});

/** velocidade do centro de massa do tick projetada na direção horizontal d (mundo) */
function projetar(k: { p: { x: number; z: number }; vcm: { r: number; t: number } }, d: { x: number; z: number }): number {
  const rh = Math.hypot(k.p.x, k.p.z), r = { x: k.p.x / rh, z: k.p.z / rh }, t = { x: -k.p.z / rh, z: k.p.x / rh };
  return (k.vcm.r * r.x + k.vcm.t * t.x) * d.x + (k.vcm.r * r.z + k.vcm.t * t.z) * d.z;
}
