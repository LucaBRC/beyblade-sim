// claude---(tigela-spline)
// O piso do BB-10 compilado (sem a crista, que é um ressalto analítico à parte) não pode ter vinco: o salto da normal entre
// amostras a Δ = 0,1 mm, ao longo do raio e da circunferência, fica no que o perfil suave e a grade explicam.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from '../../pipeline/fontes.ts';
import { lerObj } from '../../pipeline/malha.ts';
import { aneisDaMalha, avaliarPerfil } from '../../pipeline/perfil-tigela.ts';
import { ORIGEM_BB10, UNIDADE_MM, perfilBb10 } from '../../pipeline/alturas-bb10.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { criarChaoGrade } from '../../src/sim/chao-grade.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const DELTA = 0.1; // mm
const H = 1; // mm, passo da grade
/** raios do teste: do pé da concordância com o disco até 6 mm antes do vinco de 162 mm (42° → 70°), que fica e que o
 *  desfoque (σ = 1,5 mm) espalha 3σ para dentro a partir de 161,3 mm (o meio da faceta do anel de 162,06) */
const R0 = 97, R1 = 155;

describe.skipIf(!existsSync(ACERVO))('piso do BB-10 sem vinco (mapa compilado, sem crista)', async () => {
  const malhas = lerObj(readFileSync(join(ACERVO, ORIGEM_BB10), 'utf8'));
  const perfil = perfilBb10(malhas);
  const dados = await carregarDadosNode();
  const est = dados.estadios.get('bb10')!;
  const semCrista = { ...dados, estadios: new Map(dados.estadios).set('bb10', { ...est, crista: undefined }) };
  const chao = criarChaoGrade(compilarEstadio('bb10', semCrista));
  const u = dados.alturas.get('bb10')!.unidadeMm;
  const s = { altura: 0, nx: 0, ny: 0, nz: 0 };
  const normal = (xmm: number, zmm: number): number[] => { chao.alturaENormal!(xmm / 1000, zmm / 1000, s); return [s.nx, s.ny, s.nz]; };
  const saltos = (pts: number[][]): [number, number] => {
    const ns = pts.map(([x, z]) => normal(x!, z!));
    let d1 = 0, d2 = 0;
    for (let i = 1; i < ns.length; i++) d1 = Math.max(d1, Math.hypot(...ns[i]!.map((v, k) => v - ns[i - 1]![k]!)));
    for (let i = 1; i + 1 < ns.length; i++) d2 = Math.max(d2, Math.hypot(...ns[i]!.map((v, k) => ns[i - 1]![k]! - 2 * v + ns[i + 1]![k]!)));
    return [d1, d2];
  };

  // |dn/dr| do perfil = z''/(1 + z'²) (n = (−z′, 1)/√(1 + z′²)); a normal bilinear olha nós até 2 mm em volta
  let dndr = 0, z3 = 0;
  for (let r = R0 - 2; r <= R1 + 2; r += 0.01) {
    const a = avaliarPerfil(perfil, r);
    dndr = Math.max(dndr, a.z2 / (1 + a.z1 * a.z1));
    z3 = Math.max(z3, Math.abs(avaliarPerfil(perfil, r + 0.005).z2 - avaliarPerfil(perfil, r - 0.005).z2) / 0.01);
  }
  // Quantização de u: erro de cada nó ≤ u/2 ⇒ gradiente por diferença central erra ≤ u/(2H) ⇒ a inclinação do gradiente
  // bilinear numa célula erra ≤ u/H², e o salto dela de uma célula para a outra ≤ 2u/H². Um perfil liso, na grade, salta
  // H·z‴ de célula para célula. A normal é 1-Lipschitz no gradiente. Então, a Δ:
  //   |Δn| ≤ Δ·(|dn/dr|máx + u/H²)        |Δ²n| ≤ Δ·(2u/H² + H·z‴máx)
  const limite1 = DELTA * (dndr + UNIDADE_MM / (H * H));
  const limite2 = DELTA * ((2 * UNIDADE_MM) / (H * H) + H * z3);

  it(`a grade guarda a altura a cada ${UNIDADE_MM * 1000} µm (o limite de |Δ²n| conta com isso)`, () => {
    expect(u).toBeLessThanOrEqual(UNIDADE_MM);
  });

  it('ao longo do raio (97–155 mm, 8 ângulos, dois deles no meio da faceta): |Δn| e |Δ²n| nos limites', () => {
    const res = [0, 5.625, 30, 45, 77, 123.75, 200, 300].map((g) => {
      const c = Math.cos((g * Math.PI) / 180), sn = Math.sin((g * Math.PI) / 180), pts: number[][] = [];
      for (let k = 0; R0 + k * DELTA <= R1; k++) pts.push([(R0 + k * DELTA) * c, (R0 + k * DELTA) * sn]);
      return saltos(pts);
    });
    const d1 = Math.max(...res.map((r) => r[0])), d2 = Math.max(...res.map((r) => r[1]));
    console.log(`raio: |Δn| máx ${d1.toExponential(2)} (limite ${limite1.toExponential(2)}), |Δ²n| máx ${d2.toExponential(2)} (limite ${limite2.toExponential(2)})`);
    expect(d1).toBeLessThanOrEqual(limite1);
    expect(d2).toBeLessThanOrEqual(limite2);
  });

  it('ao longo da circunferência (100, 110, 145 e 150 mm, fora da crista): |Δ²n| no limite (sem as facetas de 11,25°)', () => {
    const d2 = Math.max(...[100, 110, 145, 150].map((r) => {
      const n = Math.round((2 * Math.PI * r) / DELTA), pts: number[][] = [];
      for (let i = 0; i <= n; i++) pts.push([r * Math.cos((2 * Math.PI * i) / n), r * Math.sin((2 * Math.PI * i) / n)]);
      return saltos(pts)[1];
    }));
    console.log(`circunferência: |Δ²n| máx ${d2.toExponential(2)} (limite ${limite2.toExponential(2)})`);
    expect(d2).toBeLessThanOrEqual(limite2);
  });

  it('o mapa passa a ≤ 110 µm dos vértices dos anéis 1–4 (o 5º, a 162 mm, fica no desfoque do vinco de 70°)', () => {
    const aneis = aneisDaMalha(malhas.filter((m) => ['mesh2', 'mesh4'].includes(m.nome.split('_')[0]!))).slice(0, 4);
    const d = aneis.flatMap((a) => Array.from({ length: 32 }, (_, j) => {
      chao.alturaENormal!((a.r / 1000) * Math.cos((j * Math.PI) / 16), (a.r / 1000) * Math.sin((j * Math.PI) / 16), s);
      return s.altura * 1000 - a.y;
    }));
    const max = Math.max(...d.map(Math.abs)), rms = Math.sqrt(d.reduce((a, b) => a + b * b, 0) / d.length);
    console.log(`mapa × vértices dos anéis 1–4: máx ${(max * 1000).toFixed(1)} µm, RMS ${(rms * 1000).toFixed(1)} µm`);
    expect(max).toBeLessThanOrEqual(0.11);
  });
});
