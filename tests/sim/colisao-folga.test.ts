// claude---(manifold)
// Regressão do achado do oráculo MuJoCo (worktree oraculo-mujoco, cenário 3): no contato especulativo o
// ponto ficava na superfície de um disco e o braço do outro incluía a folga do tick. A troca de giro saía
// assimétrica em folga/R e, no caso que gruda, o Jt ficava 8% a 39% abaixo do analítico. Com o manifold
// (ligado por padrão), o ponto vai para o meio da folga: os dois braços ficam iguais (R + folga/2 cada; o
// comprimento ainda depende da folga), e o atrito zera o escorregamento no mesmo ponto para os dois, então a
// troca de giro fica simétrica e o Jt/Jn do caso que gruda não depende da folga.
// Corpo do oráculo: o Storm Pegasus compilado (massa, I1, I3, l, raio da roda); faixa de 8 mm centrada
// no centro de massa (choque central); cada um a 1 m/s contra o outro; e = 0,45, μ = 0,3.
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { omega } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo } from '../../src/sim/mundo.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { contornoDeCilindros } from '../../src/content/contorno-bey.ts';
import { specTeste } from './apoio.ts';

const C = { massa: 0.0362, I1: 6.048041754827204e-6, I3: 1.1238408831710215e-5, l: 0.01869240179321025, R: 0.0229032574093 };
const E = 0.45, MU = 0.3;
const spec = (sentido: 1 | -1) => specTeste({
  sentido, massa: C.massa, I1: C.I1, I3: C.I3, l: C.l, roda: { raio: C.R, alturaBase: C.l - 0.004 },
  contorno: contornoDeCilindros([{ raio: C.R, y0: C.l - 0.004, y1: C.l + 0.004, material: 'metal' }]),
  ponta: { forma: 'bola', raio: 0.0005, atrito: 0 },
});

/** Choque frontal; `dx` afasta os dois no começo, o que muda a folga no tick do impulso. */
function choque(omegaA: number, sentidoB: 1 | -1, omegaB: number, dx: number) {
  const m = criarMundo({ chao: criarChaoPlano(-1), beys: [spec(1), spec(sentidoB)], semente: 1, materiais: tabelaUniforme({ atrito: MU, restituicao: E }) });
  const base = { z: 0, inclinacao: 0, alturaQueda: 1, fase: 0, velocidade: 1 };
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.03 - dx, direcao: 0, omega: omegaA } });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.03 + dx, direcao: Math.PI, omega: omegaB } });
  passo(m);
  const [a, b] = m.corpos as [Corpo, Corpo];
  const wA0 = omega(a).y, wB0 = omega(b).y, vx0 = a.v.x, vz0 = a.v.z;
  let folga = NaN;
  for (let i = 0; i < 80; i++) {
    passo(m);
    const u = m.ultimoPasso!, p = u.coleta.pares[0];
    if (!p || !Number.isNaN(folga) || u.impulsos.slice(p.inicio, p.fim).every((j) => j <= 0)) continue;
    folga = -Math.max(...u.coleta.contatos.slice(p.inicio, p.fim).map((k) => k.profundidade));
  }
  return { assimetria: Math.abs((omega(b).y - wB0) / (omega(a).y - wA0)) - 1, jtSobreJn: Math.abs((a.v.z - vz0) / (a.v.x - vx0)), folga };
}

const FOLGAS = [0, 0.0001, 0.0002, 0.0003, 0.0004];

describe('contato especulativo: o braço dos dois corpos não depende da folga', () => {
  it('troca de giro simétrica (|ΔωB/ΔωA| − 1 < 0,1%), com a folga de 0,2 a 1 mm', () => {
    for (const [oA, sB, oB] of [[500, -1, 300], [500, -1, 450], [500, 1, 500]] as const) {
      const rs = FOLGAS.map((dx) => choque(oA, sB, oB, dx));
      expect(Math.min(...rs.map((r) => r.folga))).toBeLessThan(0.0003);
      expect(Math.max(...rs.map((r) => r.folga))).toBeGreaterThan(0.0008);
      for (const r of rs) expect(Math.abs(r.assimetria)).toBeLessThan(0.001);
    }
  });

  it('giros opostos 500/450 (gruda): Jt/Jn no analítico ±2%, em toda folga', () => {
    // gruda: o Jt zera o escorregamento R·(|ωA| − |ωB|) com a massa tangente dos dois, 2·(1/m + R²/I3);
    // Jn = (1 + e)·m·v (massa reduzida m/2, aproximação de 2 m/s)
    const jt = (C.R * (500 - 450)) / (2 * (1 / C.massa + (C.R * C.R) / C.I3));
    const jn = (1 + E) * C.massa * 1;
    expect(jt / jn).toBeLessThan(MU); // gruda de fato
    for (const dx of FOLGAS) expect(Math.abs(choque(500, -1, 450, dx).jtSobreJn / (jt / jn) - 1)).toBeLessThan(0.02);
  });
});
