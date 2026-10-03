// Porte de ContactConstraintNormalPart::solve_mlcp_two_constraints (rapier master 28d0ba9), cfm=1, caminho de bloco
export function rapier2x2(K, c, prev = [0, 0]) {
  const k11 = K[0][0], k22 = K[1][1], k12 = K[0][1];
  const b1 = c[0] + (0) , b2 = c[1]; // c já é "dvel - K*prev" no nosso formato (x0 = 0)
  const det = k11 * k22 - k12 * k12, inv = 1 / det;
  const n0 = [(k12 * b2 - k22 * b1) * inv, (k12 * b1 - k11 * b2) * inv];
  const c1x = -b1 / k11, c2y = -b2 / k22;
  const keep0 = det > 0 && n0[0] >= 0 && n0[1] >= 0;
  const keep1 = c1x >= 0 && b2 + k12 * c1x >= 0;
  const keep2 = c2y >= 0 && b1 + k12 * c2y >= 0;
  const keep3 = b1 >= 0 && b2 >= 0;
  if (keep0) return { x: n0, caso: 0 };
  if (keep1) return { x: [c1x, 0], caso: 1 };
  if (keep2) return { x: [0, c2y], caso: 2 };
  if (keep3) return { x: [0, 0], caso: 3 };
  return { x: prev, caso: -1 };
}
// força bruta independente: enumera os 4 conjuntos ativos e confere complementaridade
export function bruto(K, c) {
  const out = [];
  for (const S of [[0, 1], [0], [1], []]) {
    let x = [0, 0];
    if (S.length === 2) { const det = K[0][0]*K[1][1]-K[0][1]**2; x = [(-K[1][1]*c[0]+K[0][1]*c[1])/det, (K[0][1]*c[0]-K[0][0]*c[1])/det]; }
    if (S.length === 1) { const i = S[0]; x[i] = -c[i] / K[i][i]; }
    const w = [c[0] + K[0][0]*x[0] + K[0][1]*x[1], c[1] + K[1][0]*x[0] + K[1][1]*x[1]];
    if (x.every(t => t >= 0) && w.every(t => t >= -1e-14)) out.push({ S, x, w });
  }
  return out;
}
