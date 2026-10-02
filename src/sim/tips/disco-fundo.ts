// claude---(disco-chao)
// O ponto mais fundo do disco da ponta plana (face e borda) no chão de verdade, sem plano tangente.
// Profundidade de um ponto P: (h(P) − P.y)·n_y(P), a penetração ao longo da normal local (a mesma métrica
// do contato da roda e do diag). Na crista (raio de curvatura ~0,86 mm contra a = 2,775 mm) e nos vincos da
// tigela, a área de contato não é pequena diante dos raios de curvatura, e o plano tangente no centro, que
// a hipótese de contato local de Hertz supõe (Johnson 1985, Contact Mechanics, §4.1), erra por milímetros.
// Busca em grade fixa e ordem fixa, só + − × ÷ e sqrt (determinismo Node × navegador):
//  - borda: K direções, bissecção do ângulo em volta da melhor (o máximo na borda tem quina quando a borda
//    cruza uma crista, e a bissecção não precisa de derivada) e um polimento pelo vértice da parábola;
//  - face: o centro e um anel a a/2; se o chão tiver uma bossa sob o disco, busca em padrão presa ao disco;
//  - o candidato analítico de antes (a borda baixa pela normal do centro) entra sempre: no plano ele é o
//    máximo exato, e o resultado sai igual ao do modelo de antes.

import type { Chao, AmostraChao } from '../chao.ts';
import { amostrarChao } from '../chao.ts';

type Dir = readonly [number, number];

/** Dobra o número de direções unitárias: entre cada par vizinho, a soma normalizada (o meio do ângulo). */
function bissectar(d: readonly Dir[]): Dir[] {
  const r: Dir[] = [];
  for (let k = 0; k < d.length; k++) {
    const p = d[k] as Dir, q = d[(k + 1) % d.length] as Dir;
    const sx = p[0] + q[0], sz = p[1] + q[1], l = Math.sqrt(sx * sx + sz * sz);
    r.push(p, [sx / l, sz / l]);
  }
  return r;
}

/** Direções a cada 2π/K no plano do disco, sem sin/cos: os 4 eixos bissectados (igual em todo motor de JS). */
export const DIRECOES_8 = bissectar([[1, 0], [0, 1], [-1, 0], [0, -1]]);
export const DIRECOES_16 = bissectar(DIRECOES_8);
export const DIRECOES_32 = bissectar(DIRECOES_16);
export const DIRECOES_64 = bissectar(DIRECOES_32);

export interface Amostragem {
  /** direções da borda, uniformes e em ordem de ângulo */
  readonly borda: readonly Dir[];
  /** passos da bissecção do ângulo na borda (2 avaliações cada; o arco cai à metade) */
  readonly refinosBorda: number;
  /** polir a borda com o vértice da parábola (1 avaliação) */
  readonly parabola: boolean;
  /** amostras do anel a a/2 da face, nas direções da borda de K/anel em K (anel divide K) */
  readonly anel: number;
  /** excesso mínimo da bossa (m) para buscar o máximo no meio da face (as ondulações da grade ficam abaixo) */
  readonly limiarBossa: number;
  /** passo mínimo da busca na face, em frações de a (para quando o passo fica abaixo) */
  readonly passoMinFace: number;
  /** teto de rodadas da busca na face (4 avaliações cada) */
  readonly rodadasFace: number;
}

/** Escolha justificada no LEIA-ME da pasta (erro contra a referência densa × custo). */
export const AMOSTRAGEM: Amostragem = {
  borda: DIRECOES_16, refinosBorda: 6, parabola: true, anel: 8, limiarBossa: 1e-5, passoMinFace: 0.004, rodadasFace: 40,
};

/** ganho mínimo por passo da busca na face, × h² (1/m): curvaturas de raio acima de 10 cm não contam */
const FORCA = 5;

/** margem de empate a favor do candidato analítico, m (muito abaixo de qualquer penetração que importe) */
const EMPATE = 1e-15;
/** valores da borda amostrada (sem alocar por chamada; até 64 direções) */
const BORDA = new Float64Array(64);
/** rascunho das consultas ao chão: altura e normal numa consulta só, nos mesmos bits (sem alocar) */ // claude---(disco-chao)
const AM: AmostraChao = { altura: 0, nx: 0, ny: 1, nz: 0 };

export interface FundoDisco {
  /** ponto do disco mais fundo, mundo */
  readonly x: number; readonly y: number; readonly z: number;
  /** penetração dele ao longo da normal local, m (pode ser ≤ 0: não toca) */
  readonly profundidade: number;
  /** penetração do centro do disco, m (≤ profundidade: o centro é candidato) */
  readonly centro: number;
}

/**
 * Centro do disco (cx, cy, cz), eixo unitário (ux, uy, uz), raio a; (p0x, p0y, p0z) é o candidato analítico.
 * Devolve o ponto mais fundo da face e da borda.
 */
export function fundoDoDisco(chao: Chao, cx: number, cy: number, cz: number, ux: number, uy: number, uz: number, a: number,
  p0x: number, p0y: number, p0z: number, am: Amostragem = AMOSTRAGEM): FundoDisco {
  // base do plano do disco presa ao mundo (não gira com o bey): e1 = x do mundo sem a parte no eixo
  let e1x = 1 - ux * ux, e1y = -ux * uy, e1z = -ux * uz;
  let l2 = e1x * e1x + e1y * e1y + e1z * e1z;
  if (l2 < 0.25) { e1x = -uz * ux; e1y = -uz * uy; e1z = 1 - uz * uz; l2 = e1x * e1x + e1y * e1y + e1z * e1z; }
  const il = 1 / Math.sqrt(l2);
  e1x *= il; e1y *= il; e1z *= il;
  const e2x = uy * e1z - uz * e1y, e2y = uz * e1x - ux * e1z, e2z = ux * e1y - uy * e1x;
  const prof = (p: number, q: number): number => {
    const x = cx + p * e1x + q * e2x, y = cy + p * e1y + q * e2y, z = cz + p * e1z + q * e2z;
    amostrarChao(chao, x, z, AM); // claude---(disco-chao)
    return (AM.altura - y) * AM.ny;
  };

  // candidato analítico primeiro; empate (até EMPATE) fica com ele: no plano, um ponto da borda a 1e-8 rad
  // dele pode passá-lo só por arredondamento, e a normal (sem a tangente do giro) mudaria na 9ª casa
  let mx = p0x, my = p0y, mz = p0z;
  amostrarChao(chao, p0x, p0z, AM); // claude---(disco-chao)
  let melhor = (AM.altura - p0y) * AM.ny;
  let mp = 0, mq = 0, emPlano = false; // o melhor em coordenadas do disco (se não for o analítico)
  const aceitar = (p: number, q: number, d: number): void => { if (d > melhor + EMPATE) { melhor = d; mp = p; mq = q; emPlano = true; } };

  // borda: amostras e bissecção do ângulo em volta da melhor
  const K = am.borda.length;
  let kb = 0, db = -Infinity;
  for (let k = 0; k < K; k++) {
    const d = am.borda[k] as Dir, pr = prof(a * d[0], a * d[1]);
    BORDA[k] = pr;
    if (pr > db) { db = pr; kb = k; }
  }
  const dk = am.borda[kb] as Dir, dl = am.borda[(kb + K - 1) % K] as Dir, dr = am.borda[(kb + 1) % K] as Dir;
  let cpx = dk[0], cpz = dk[1], lx = dl[0], lz = dl[1], rx = dr[0], rz = dr[1];
  let vl = BORDA[(kb + K - 1) % K] as number, vr = BORDA[(kb + 1) % K] as number;
  for (let it = 0; it < am.refinosBorda; it++) {
    let sx = lx + cpx, sz = lz + cpz, s = 1 / Math.sqrt(sx * sx + sz * sz);
    const mlx = sx * s, mlz = sz * s;
    sx = rx + cpx; sz = rz + cpz; s = 1 / Math.sqrt(sx * sx + sz * sz);
    const mrx = sx * s, mrz = sz * s;
    const dL = prof(a * mlx, a * mlz), dR = prof(a * mrx, a * mrz);
    if (dL > db && dL >= dR) { rx = cpx; rz = cpz; vr = db; cpx = mlx; cpz = mlz; db = dL; }
    else if (dR > db) { lx = cpx; lz = cpz; vl = db; cpx = mrx; cpz = mrz; db = dR; }
    else { lx = mlx; lz = mlz; vl = dL; rx = mrx; rz = mrz; vr = dR; }
  }
  // polimento: vértice da parábola por (L, C, R), no parâmetro t da reta tangente (direção = c + t·c⊥
  // normalizada: só sqrt); no máximo liso acerta em um passo o que a bissecção levaria muitos
  if (am.parabola && db >= vl && db >= vr) {
    const ppx = -cpz, ppz = cpx;
    const tl = (lx * ppx + lz * ppz) / (lx * cpx + lz * cpz), tr = (rx * ppx + rz * ppz) / (rx * cpx + rz * cpz);
    const den = tr * (db - vl) - tl * (db - vr);
    if (den !== 0) {
      const t = (-0.5 * (tl * tl * (db - vr) - tr * tr * (db - vl))) / den;
      if (t > tl && t < tr) {
        const sx = cpx + t * ppx, sz = cpz + t * ppz, s = 1 / Math.sqrt(sx * sx + sz * sz);
        const pr = prof(a * sx * s, a * sz * s);
        if (pr > db) { db = pr; cpx = sx * s; cpz = sz * s; }
      }
    }
  }
  aceitar(a * cpx, a * cpz, db);

  // face: centro e anel a a/2. O meio da face só passa a borda se o chão tiver uma bossa (côncavo para baixo)
  // sob o disco: no plano e na tigela (côncava para cima) o máximo é da borda. A bossa aparece como excesso
  // do ponto do meio sobre a média das pontas, em cada raio (centro, a/2, borda) e em cada diâmetro.
  const centro = prof(0, 0);
  let fp = 0, fq = 0, df = centro, bossa = -Infinity;
  const M = am.anel, passo = M > 0 ? K / M : 0;
  for (let k = 0; k < M; k++) {
    const d = am.borda[k * passo] as Dir, pr = prof(0.5 * a * d[0], 0.5 * a * d[1]);
    const raio = pr - 0.5 * (centro + (BORDA[k * passo] as number));
    if (raio > bossa) bossa = raio;
    if (pr > df) { df = pr; fp = 0.5 * a * d[0]; fq = 0.5 * a * d[1]; }
  }
  for (let k = 0; k < K / 2; k++) {
    const diametro = centro - 0.5 * ((BORDA[k] as number) + (BORDA[k + K / 2] as number));
    if (diametro > bossa) bossa = diametro;
  }
  // direções da busca: através da crista (a parte da normal do chão no plano do disco) e ao longo dela;
  // sobe só com ganho > FORCA·h² (decréscimo suficiente: Kolda, Lewis e Torczon 2003, SIAM Review 45(3)),
  // senão a curvatura do anel puxa a busca ao longo da crista até a borda, longe do máximo do meio da face
  let g1 = 1, g2 = 0;
  if (bossa > am.limiarBossa) {
    amostrarChao(chao, cx + fp * e1x + fq * e2x, cz + fp * e1z + fq * e2z, AM); // claude---(disco-chao)
    const n1 = AM.nx * e1x + AM.ny * e1y + AM.nz * e1z, n2 = AM.nx * e2x + AM.ny * e2y + AM.nz * e2z, g = n1 * n1 + n2 * n2;
    if (g > 1e-12) { const ig = 1 / Math.sqrt(g); g1 = n1 * ig; g2 = n2 * ig; }
  }
  let h = 0.25 * a;
  const hMin = am.passoMinFace * a, a2 = a * a;
  for (let it = 0; bossa > am.limiarBossa && it < am.rodadasFace && h >= hMin; it++) {
    let bp = fp, bq = fq, bd = df + FORCA * h * h;
    for (let m = 0; m < 4; m++) {
      const sh = m === 1 || m === 3 ? -h : h;
      let p = fp + (m < 2 ? sh * g1 : -sh * g2), q = fq + (m < 2 ? sh * g2 : sh * g1);
      const r2 = p * p + q * q;
      if (r2 > a2) { const k = a / Math.sqrt(r2); p *= k; q *= k; }
      const pr = prof(p, q);
      if (pr > bd) { bd = pr; bp = p; bq = q; }
    }
    if (bp !== fp || bq !== fq) { df = bd; fp = bp; fq = bq; } else h *= 0.5;
  }
  aceitar(fp, fq, df);

  if (emPlano) {
    mx = cx + mp * e1x + mq * e2x; my = cy + mp * e1y + mq * e2y; mz = cz + mp * e1z + mq * e2z;
  }
  return { x: mx, y: my, z: mz, profundidade: melhor, centro };
}
