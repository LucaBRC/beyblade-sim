// claude---(perf-chao)
// A otimização do chão não pode mudar um bit: altura, normal e alturaENormal novas contra a cópia
// congelada do código antigo (chao-grade-congelado.ts), em ≥ 10⁵ pontos por chão, com semente fixa,
// dentro, na borda e fora da grade (e com NaN/∞).
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { criarChaoGrade } from '../../src/sim/chao-grade.ts';
import { criarChaoPlano, criarChaoInclinado, amostrarChao } from '../../src/sim/chao.ts';
import type { Chao, AmostraChao } from '../../src/sim/chao.ts';
import { criarChaoGradeCongelado } from './chao-grade-congelado.ts';
import type { Grade } from './chao-grade-congelado.ts';

const PONTOS = 100_000;
const dados = await carregarDadosNode();

function sorteio(semente: number): () => number {
  let s = semente >>> 0; // mulberry32
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pontos: 80% numa caixa 20% maior que a grade, 10% em nós, 10% em bordas exatas; mais extremos e não finitos. */
function pontos(g: Grade, semente: number): Array<[number, number]> {
  const r = sorteio(semente), lado = (g.n - 1) * g.passo, folga = 0.1 * lado;
  const pts: Array<[number, number]> = [];
  const bordas = [g.origem, g.origem + lado, g.origem - 1e-12, g.origem + lado + 1e-12, g.origem - folga, g.origem + lado + folga];
  const borda = (): number => bordas[Math.floor(r() * 6)] as number;
  for (let i = 0; i < PONTOS; i++) {
    const k = i % 10;
    if (k < 8) pts.push([g.origem - folga + r() * (lado + 2 * folga), g.origem - folga + r() * (lado + 2 * folga)]);
    else if (k === 8) pts.push([g.origem + Math.floor(r() * g.n) * g.passo, g.origem + Math.floor(r() * g.n) * g.passo]);
    else pts.push([borda(), r() < 0.5 ? borda() : g.origem + r() * lado]);
  }
  pts.push([NaN, 0], [0, NaN], [Infinity, 0], [0, -Infinity], [-0, -0], [1e9, -1e9]);
  return pts;
}

/** Compara nos bits (Object.is separa -0 de 0); devolve quantos pontos e quantas diferenças. */
function compararBits(novo: Chao, velho: Chao, pts: Array<[number, number]>) {
  const s: AmostraChao = { altura: 0, nx: 0, ny: 0, nz: 0 };
  let difs = 0;
  for (const [x, z] of pts) {
    const ha = velho.altura(x, z), hn = velho.normal(x, z);
    const na = novo.altura(x, z), nn = novo.normal(x, z);
    amostrarChao(novo, x, z, s);
    if (!novo.alturaENormal) throw new Error('chão novo sem alturaENormal');
    const ok = Object.is(na, ha) && Object.is(nn.x, hn.x) && Object.is(nn.y, hn.y) && Object.is(nn.z, hn.z)
      && Object.is(s.altura, ha) && Object.is(s.nx, hn.x) && Object.is(s.ny, hn.y) && Object.is(s.nz, hn.z);
    if (!ok) difs++;
  }
  return { total: pts.length, difs };
}

function gradeSintetica(n: number, passo: number, origem: number, f: (x: number, z: number) => number): Grade {
  const alturas = new Float64Array(n * n);
  for (let iz = 0; iz < n; iz++) for (let ix = 0; ix < n; ix++) alturas[iz * n + ix] = f(origem + ix * passo, origem + iz * passo);
  return { n, passo, origem, alturas };
}

describe('chão: otimização sem mudar bits', () => {
  it('a cópia congelada reproduz o código de 87b4c8b (sanidade: o teste não é vazio)', () => {
    const g = gradeSintetica(5, 0.01, -0.02, (x, z) => x * x + 0.3 * z);
    expect(criarChaoGradeCongelado(g).altura(0.001, 0.002)).toBe(criarChaoGrade(g).altura(0.001, 0.002));
  });

  it('há estádios reais para comparar (BB-10 entre eles)', () => {
    expect(dados.estadios.has('bb10')).toBe(true);
  });

  for (const id of dados.estadios.keys()) {
    it(`estádio ${id}: ${PONTOS} pontos, 0 diferenças (sem o ressalto)`, () => {
      const { ressalto: _fora, ...g } = compilarEstadio(id, dados); // claude---(crista-normal) o congelado não conhece o ressalto
      const r = compararBits(criarChaoGrade(g), criarChaoGradeCongelado(g), pontos(g, 12345));
      expect(r.total).toBeGreaterThanOrEqual(PONTOS);
      expect(r.difs).toBe(0);
    });
    // claude---(crista-normal) com o ressalto, longe do anel (|r − raio| > flanco + 2 passos) nada muda
    it(`estádio ${id}: com o ressalto, 0 diferenças longe da crista`, () => {
      const g = compilarEstadio(id, dados);
      const c = g.ressalto;
      const longe = pontos(g, 12345).filter(([x, z]) => {
        if (!c || !Number.isFinite(x) || !Number.isFinite(z)) return true;
        const r = Math.sqrt(x * x + z * z);
        return r < c.raio - c.flancoDentro - 2 * g.passo || r > c.raio + c.flancoFora + 2 * g.passo;
      });
      const r = compararBits(criarChaoGrade(g), criarChaoGradeCongelado(g), longe);
      expect(r.difs).toBe(0);
    });
  }

  const ruido = sorteio(7);
  const sinteticas: Array<[string, Grade]> = [
    ['plano inclinado', gradeSintetica(21, 0.01, -0.1, (x, z) => 0.5 * x + 0.2 * z + 0.01)],
    ['tigela', gradeSintetica(64, 0.004, -0.126, (x, z) => 3 * (x * x + z * z))],
    ['ruído', gradeSintetica(33, 0.007, -0.11, () => (ruido() - 0.5) * 0.01)],
    ['2×2 (célula única)', gradeSintetica(2, 0.05, 0.1, (x, z) => x - 2 * z)],
    ['origem positiva e passo estranho', gradeSintetica(17, 1 / 3, 5.3, (x, z) => Math.hypot(x - 8, z - 8) * 0.01)],
  ];
  for (const [nome, g] of sinteticas) {
    it(`grade ${nome}: ${PONTOS} pontos, 0 diferenças`, () => {
      const r = compararBits(criarChaoGrade(g), criarChaoGradeCongelado(g), pontos(g, 99));
      expect(r.total).toBeGreaterThanOrEqual(PONTOS);
      expect(r.difs).toBe(0);
    });
  }

  it('alturas mexidas depois de criar a grade: a altura continua lendo o vetor vivo (como antes)', () => {
    const g = gradeSintetica(9, 0.02, -0.08, (x, z) => x + z);
    const novo = criarChaoGrade(g), velho = criarChaoGradeCongelado(g);
    g.alturas[40] = 0.5;
    expect(Object.is(novo.altura(0.003, 0.004), velho.altura(0.003, 0.004))).toBe(true);
    const s: AmostraChao = { altura: 0, nx: 0, ny: 0, nz: 0 };
    amostrarChao(novo, 0.003, 0.004, s);
    expect(Object.is(s.altura, velho.altura(0.003, 0.004))).toBe(true);
  });

  it(`plano e inclinado: alturaENormal igual a altura e normal nos bits (${PONTOS} pontos cada)`, () => {
    for (const c of [criarChaoPlano(0.02), criarChaoInclinado(0.5, -0.2, 0.01)]) {
      const s: AmostraChao = { altura: 0, nx: 0, ny: 0, nz: 0 };
      const r = sorteio(3);
      for (let i = 0; i < PONTOS; i++) {
        const x = r() - 0.5, z = r() - 0.5;
        amostrarChao(c, x, z, s);
        const n = c.normal(x, z);
        const iguais = Object.is(s.altura, c.altura(x, z)) && Object.is(s.nx, n.x) && Object.is(s.ny, n.y) && Object.is(s.nz, n.z);
        if (!iguais) throw new Error(`alturaENormal difere de altura/normal em (${x}, ${z})`);
      }
    }
  });

  it('amostrarChao cai em altura + normal quando o chão não tem alturaENormal', () => {
    const c: Chao = { altura: (x) => x * 2, normal: () => ({ x: 0, y: 1, z: 0 }) };
    const s: AmostraChao = { altura: 0, nx: 9, ny: 9, nz: 9 };
    amostrarChao(c, 3, 4, s);
    expect(s).toEqual({ altura: 6, nx: 0, ny: 1, nz: 0 });
  });

  it('alturaENormal da grade não prende estado entre chamadas (dentro, fora, dentro)', () => {
    const c = criarChaoGrade(gradeSintetica(9, 0.02, -0.08, (x, z) => x * x - z));
    const s: AmostraChao = { altura: 0, nx: 0, ny: 0, nz: 0 };
    amostrarChao(c, 0.01, 0.02, s);
    const primeira = { ...s };
    amostrarChao(c, 5, 5, s); // fora
    expect(s).toEqual({ altura: -1, nx: 0, ny: 1, nz: 0 });
    amostrarChao(c, 0.01, 0.02, s);
    expect(s).toEqual(primeira);
  });
});
