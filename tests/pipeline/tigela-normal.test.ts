// claude---(tigela-lisa)
// O piso do BB-10 tigela lisa compilado não tem vinco: o salto da normal entre amostras a Δ = 0,1 mm, ao longo do raio e da
// circunferência, fica no que o perfil suave e a grade explicam. O mesmo limite reprova o piso do BB-10 de hoje (os "dentes").
// Sem a crista (ressalto analítico à parte); a bacia só entra no teste da emenda.
import { describe, it, expect } from 'vitest';
import { ANEIS_BB10, UNIDADE_LISO_MM as U, perfilBb10 } from '../../pipeline/alturas-bb10-liso.ts';
import { avaliarPerfil } from '../../pipeline/perfil-tigela.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { relevoBacia } from '../../src/content/bacia.ts';
import { criarChaoGrade } from '../../src/sim/chao-grade.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const DELTA = 0.1; // mm
const H = 1; // mm, passo da grade
/** do pé da concordância com o disco até 6 mm antes do vinco de 162 mm (42° → 70°), que fica e que o desfoque (σ = 1,5 mm)
 *  espalha 3σ para dentro a partir de 157,5 mm */
const R0 = 97, R1 = 155;

describe('piso do BB-10 sem vinco (mapa compilado, sem crista)', async () => {
  const perfil = perfilBb10();
  const dados = await carregarDadosNode();
  const chaoDe = (id: string, comBacia: boolean) => {
    const est = dados.estadios.get(id)!;
    const sem = { ...dados, estadios: new Map(dados.estadios).set(id, { ...est, crista: undefined, ...(comBacia ? {} : { bacia: undefined }) }) };
    return criarChaoGrade(compilarEstadio(id, sem));
  };
  const s = { altura: 0, nx: 0, ny: 0, nz: 0 };
  const saltos = (chao: ReturnType<typeof chaoDe>, pts: number[][]): [number, number] => {
    const ns = pts.map(([x, z]) => { chao.alturaENormal!(x! / 1000, z! / 1000, s); return [s.nx, s.ny, s.nz]; });
    let d1 = 0, d2 = 0;
    for (let i = 1; i < ns.length; i++) d1 = Math.max(d1, Math.hypot(...ns[i]!.map((v, k) => v - ns[i - 1]![k]!)));
    for (let i = 1; i + 1 < ns.length; i++) d2 = Math.max(d2, Math.hypot(...ns[i]!.map((v, k) => ns[i - 1]![k]! - 2 * v + ns[i + 1]![k]!)));
    return [d1, d2];
  };
  const raios = (chao: ReturnType<typeof chaoDe>) => [0, 5.625, 30, 45, 77, 123.75, 200, 300].map((g) => {
    const c = Math.cos((g * Math.PI) / 180), sn = Math.sin((g * Math.PI) / 180), pts: number[][] = [];
    for (let k = 0; R0 + k * DELTA <= R1; k++) pts.push([(R0 + k * DELTA) * c, (R0 + k * DELTA) * sn]);
    return saltos(chao, pts);
  });
  const circunf = (chao: ReturnType<typeof chaoDe>) => [100, 110, 145, 150].map((r) => {
    const n = Math.round((2 * Math.PI * r) / DELTA), pts: number[][] = [];
    for (let i = 0; i <= n; i++) pts.push([r * Math.cos((2 * Math.PI * i) / n), r * Math.sin((2 * Math.PI * i) / n)]);
    return saltos(chao, pts)[1];
  });

  // |dn/dr| do perfil = z''/(1 + z'²) (n = (−z′, 1)/√(1 + z′²)); a normal bilinear olha nós até 2 mm em volta
  let dndr = 0, z3 = 0;
  for (let r = R0 - 2; r <= R1 + 2; r += 0.01) {
    const a = avaliarPerfil(perfil, r);
    dndr = Math.max(dndr, a.z2 / (1 + a.z1 * a.z1));
    z3 = Math.max(z3, Math.abs(avaliarPerfil(perfil, r + 0.005).z2 - avaliarPerfil(perfil, r - 0.005).z2) / 0.01);
  }
  // Quantização de U: erro de cada nó ≤ U/2 ⇒ o gradiente por diferença central erra ≤ U/(2H) ⇒ a inclinação do gradiente
  // bilinear numa célula erra ≤ U/H², e o salto dela de uma célula para a outra ≤ 2U/H². Um perfil liso, na grade, salta
  // H·z‴ de célula para célula. A normal é 1-Lipschitz no gradiente. Então, a Δ:
  //   |Δn| ≤ Δ·(|dn/dr|máx + U/H²)        |Δ²n| ≤ Δ·(2U/H² + H·z‴máx)
  const limite1 = DELTA * (dndr + U / (H * H));
  const limite2 = DELTA * ((2 * U) / (H * H) + H * z3);
  const liso = chaoDe('bb10-liso', false), hoje = chaoDe('bb10', false);

  it('ao longo do raio (97–155 mm, 8 ângulos): o liso fica nos limites de |Δn| e |Δ²n|', () => {
    const res = raios(liso);
    const d1 = Math.max(...res.map((r) => r[0])), d2 = Math.max(...res.map((r) => r[1]));
    console.log(
      `liso, raio: |Δn| máx ${d1.toExponential(2)} (limite ${limite1.toExponential(2)}), |Δ²n| máx ${d2.toExponential(2)} (limite ${limite2.toExponential(2)})`
    );
    expect(d1).toBeLessThanOrEqual(limite1);
    expect(d2).toBeLessThanOrEqual(limite2);
  });
  it('ao longo da circunferência (100, 110, 145 e 150 mm): o liso fica no limite de |Δ²n| (sem as facetas de 11,25°)', () => {
    const d2 = Math.max(...circunf(liso));
    console.log(`liso, circunferência: |Δ²n| máx ${d2.toExponential(2)} (limite ${limite2.toExponential(2)})`);
    expect(d2).toBeLessThanOrEqual(limite2);
  });
  it('o mesmo limite reprova o piso do BB-10 de hoje (os dentes): na circunferência e no raio', () => {
    const c = Math.max(...circunf(hoje)), r2 = Math.max(...raios(hoje).map((r) => r[1]));
    console.log(`BB-10 de hoje: circunferência |Δ²n| ${c.toExponential(2)}, raio |Δ²n| ${r2.toExponential(2)} (limite ${limite2.toExponential(2)})`);
    expect(c).toBeGreaterThan(limite2);
    expect(r2).toBeGreaterThan(limite2);
  });

  it('o liso passa a ≤ 110 µm dos vértices dos anéis 1–4 (o 5º, a 162 mm, fica no desfoque do vinco de 70°)', () => {
    const d = ANEIS_BB10.slice(0, 4).flatMap((a) => Array.from({ length: 32 }, (_, j) => {
      liso.alturaENormal!((a.r / 1000) * Math.cos((j * Math.PI) / 16), (a.r / 1000) * Math.sin((j * Math.PI) / 16), s);
      return s.altura * 1000 - a.y;
    }));
    const max = Math.max(...d.map(Math.abs)), rms = Math.sqrt(d.reduce((a, b) => a + b * b, 0) / d.length);
    console.log(`liso × vértices dos anéis 1–4: máx ${(max * 1000).toFixed(1)} µm, RMS ${(rms * 1000).toFixed(1)} µm`);
    expect(max).toBeLessThanOrEqual(0.11);
  });

  it('a emenda com o rebaixo central é lisa: perfil + bacia é C1 em r = R (bacia) e em r = ra, e o chão com a bacia fica nos limites', () => {
    const b = dados.estadios.get('bb10-liso')!.bacia!;
    const bacia = { raio: 110, profundidade: 3.4, raioDisco: b.raioDisco.si * 1000 }; // meio das faixas, o padrão do jogo
    const e = 1e-6, soma = (r: number) => avaliarPerfil(perfil, r).z + relevoBacia(r, bacia);
    const d = (r: number) => (soma(r + e) - soma(r - e)) / (2 * e);
    expect(Math.abs(soma(bacia.raio + e) - soma(bacia.raio - e))).toBeLessThan(1e-5); // C0
    // C1: z' igual dos dois lados
    expect(Math.abs((soma(bacia.raio + 2 * e) - soma(bacia.raio + e)) / e - (soma(bacia.raio - e) - soma(bacia.raio - 2 * e)) / e)).toBeLessThan(1e-3);
    expect(Math.abs(d(perfil.ra + 1e-3) - d(perfil.ra - 1e-3))).toBeLessThan(1e-4); // o perfil é C2 com o disco; a bacia ali é suave
    // o salto de z'' da bacia em R (8·D/R²) entra no limite de |Δ²n| como Δ·J
    const J = (8 * bacia.profundidade) / (bacia.raio * bacia.raio);
    const comBacia = chaoDe('bb10-liso', true);
    const res = raios(comBacia);
    expect(Math.max(...res.map((r) => r[0]))).toBeLessThanOrEqual(DELTA * (dndr + J + U / (H * H)) + 1e-9);
    expect(Math.max(...res.map((r) => r[1]))).toBeLessThanOrEqual(limite2 + DELTA * J + 1e-9);
  });
});
