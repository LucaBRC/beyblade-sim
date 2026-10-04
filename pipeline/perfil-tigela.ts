// claude---(tigela-lisa)
// Perfil radial suave da tigela do BB-10: a malha do dump monta a tigela com 5 anéis lineares de 32 vértices, e entre
// um anel e outro (e entre uma faceta e outra) o declive salta. Aqui os vértices dos anéis viram um perfil z(r) C2 e
// convexo: z'' linear por partes, ≥ 0 nos nós, z''(ra) = 0 e z = z0 para r ≤ ra (emenda C2 com o disco plano).
// Ajuste: mínimos quadrados não negativos nos anéis + λ·Σ(Δz'')² (= λ·h·∫z'''²). Unidades: mm.
import type { Grade } from './estadio.ts';
import type { Malha } from './malha.ts';
import { nnls } from './nnls.ts';

export interface Anel { readonly r: number; readonly y: number; readonly vertices: number }

export interface PerfilTigela {
  /** fim do plano (início da curva), mm */
  readonly ra: number;
  /** altura do disco plano, mm */
  readonly z0: number;
  /** nós (de ra ao fim), mm */
  readonly nos: readonly number[];
  /** z'' em cada nó, 1/mm (o primeiro é 0) */
  readonly curvaturas: readonly number[];
}

export interface Amostra { z: number; z1: number; z2: number }

/** z, z' e z'' em r (mm). Depois do último nó, continua o último segmento (cúbica). */
export function avaliarPerfil(p: PerfilTigela, r: number): Amostra {
  if (r <= p.ra) return { z: p.z0, z1: 0, z2: 0 };
  let z = p.z0, s = 0;
  const n = p.nos.length - 1;
  for (let k = 0; k < n; k++) {
    const h = p.nos[k + 1]! - p.nos[k]!, a = p.curvaturas[k]!, d = (p.curvaturas[k + 1]! - a) / h;
    const t = k === n - 1 ? r - p.nos[k]! : Math.min(r - p.nos[k]!, h);
    if (t < h || k === n - 1) {
      return { z: z + s * t + (a * t * t) / 2 + (d * t * t * t) / 6, z1: s + a * t + (d * t * t) / 2, z2: a + d * t };
    }
    z += s * h + (a * h * h) / 2 + (d * h * h * h) / 6;
    s += a * h + (d * h * h) / 2;
  }
  return { z: p.z0, z1: 0, z2: 0 };
}

/** Vértices das malhas agrupados por raio (salto > 0,5 mm separa anéis); a altura de um anel tem de ser única. */
export function aneisDaMalha(malhas: readonly Malha[]): Anel[] {
  const vistos = new Map<string, [number, number]>();
  for (const m of malhas) {
    const t = m.triangulos;
    for (let i = 0; i < t.length; i += 3) vistos.set(`${t[i]},${t[i + 1]},${t[i + 2]}`, [Math.hypot(t[i]!, t[i + 2]!), t[i + 1]!]);
  }
  const pts = [...vistos.values()].sort((a, b) => a[0] - b[0]);
  const aneis: Anel[] = [];
  let grupo: [number, number][] = [];
  const fechar = () => {
    if (grupo.length === 0) return;
    const ys = grupo.map((g) => g[1]);
    if (Math.max(...ys) - Math.min(...ys) > 1e-6) throw new Error(`anel em r ≈ ${grupo[0]![0].toFixed(2)} mm com alturas diferentes`);
    aneis.push({ r: grupo.reduce((s, g) => s + g[0], 0) / grupo.length, y: ys[0]!, vertices: grupo.length });
    grupo = [];
  };
  for (const p of pts) {
    if (grupo.length > 0 && p[0] - grupo[grupo.length - 1]![0] > 0.5) fechar();
    grupo.push(p);
  }
  fechar();
  return aneis;
}

/** Perfil de ra até o último anel, com `segmentos` segmentos iguais e penalidade λ. */
export function ajustarPerfil(aneis: readonly Anel[], z0: number, ra: number, segmentos: number, lambda: number): PerfilTigela {
  const fim = aneis[aneis.length - 1]!.r;
  const nos = Array.from({ length: segmentos + 1 }, (_, k) => ra + ((fim - ra) * k) / segmentos);
  // coluna j = efeito de z''(nó j+1) = 1 (os outros 0) na altura de cada anel: o modelo é linear nos z'' dos nós
  const coluna = (j: number) => {
    const c = nos.map((_, k) => (k === j + 1 ? 1 : 0));
    return aneis.map((a) => avaliarPerfil({ ra, z0: 0, nos, curvaturas: c }, a.r).z);
  };
  const colunas = Array.from({ length: segmentos }, (_, j) => coluna(j));
  const A: number[][] = aneis.map((_, i) => colunas.map((c) => c[i]!));
  const b = aneis.map((a) => a.y - z0);
  const raiz = Math.sqrt(lambda);
  for (let k = 0; k < segmentos; k++) A.push(Array.from({ length: segmentos }, (_, j) => (j === k ? raiz : j === k - 1 ? -raiz : 0)));
  for (let k = 0; k < segmentos; k++) b.push(0);
  return { ra, z0, nos, curvaturas: [0, ...nnls(A, b)] };
}

/** Maior |z(r) − y| nos anéis, mm. */
export const desvioMaximo = (p: PerfilTigela, aneis: readonly Anel[]): number =>
  Math.max(...aneis.map((a) => Math.abs(avaliarPerfil(p, a.r).z - a.y)));

/** ∫z'''² dr (z''' é constante por segmento): a medida de lisura que a escolha minimiza. */
export function aspereza(p: PerfilTigela): number {
  let s = 0;
  for (let k = 1; k < p.nos.length; k++) {
    const h = p.nos[k]! - p.nos[k - 1]!;
    s += (p.curvaturas[k]! - p.curvaturas[k - 1]!) ** 2 / h;
  }
  return s;
}

export interface GradeEscolha {
  readonly ras: readonly number[];
  readonly passos: readonly number[];
  readonly lambdas: readonly number[];
  readonly desvioMax: number;
}

/** Grade da regra de escolha (sub-plano docs/superpowers/plans/2026-10-03-tigela-spline.md). */
export const ESCOLHA: GradeEscolha = {
  ras: [80, 82, 84, 86, 88, 90, 92],
  passos: [4, 5, 6, 8, 10],
  lambdas: Array.from({ length: 33 }, (_, k) => 10 ** (-2 + k / 4)),
  /** mm: metade dos 110 µm do orçamento, para o desfoque e a quantização do mapa */
  desvioMax: 0.055,
};

/** O perfil mais liso (menor ∫z'''²) com desvio nos anéis ≤ desvioMax. */
export function escolherPerfil(aneis: readonly Anel[], z0: number, e: GradeEscolha = ESCOLHA): PerfilTigela {
  const fim = aneis[aneis.length - 1]!.r;
  let melhor: PerfilTigela | null = null, nota = Infinity;
  for (const ra of e.ras) for (const h of e.passos) for (const l of e.lambdas) {
    const p = ajustarPerfil(aneis, z0, ra, Math.ceil((fim - ra) / h), l);
    if (desvioMaximo(p, aneis) > e.desvioMax) continue;
    const a = aspereza(p);
    if (a < nota) { nota = a; melhor = p; }
  }
  if (!melhor) throw new Error('escolherPerfil: nenhum perfil da grade fica dentro do desvio');
  return melhor;
}

/**
 * claude---(tigela-lisa) Cópia da grade com z(r) do perfil em todo nó a r ≤ fim − `faixa` (o último anel menos 3σ do desfoque
 * do mapa); entre fim − faixa e fim o perfil e a grade de entrada se misturam por smoothstep (C1), porque ali a entrada já
 * é o vinco de 70° desfocado; fora disso (parede, saídas) fica a entrada. A entrada vem JÁ desfocada e o perfil entra SEM desfoque:
 * desfocá-lo (σ = 1,5 mm) o mudaria em σ²z''/2 (20 µm em r = 100 mm, 21 em 140, 41 a partir de 150, onde z'' = 0,037 /mm) e só
 * afastaria o chão dos anéis do dump.
 */
export function aplicarPerfil(alturas: Float64Array, g: Grade, p: PerfilTigela, faixa: number): Float64Array {
  const fim = p.nos[p.nos.length - 1]!, out = Float64Array.from(alturas);
  for (let i = 0; i < out.length; i++) {
    const r = Math.hypot(g.origem + (i % g.n) * g.passo, g.origem + Math.floor(i / g.n) * g.passo);
    if (r >= fim) continue;
    const t = Math.min(1, Math.max(0, (fim - r) / faixa)), a = t * t * (3 - 2 * t);
    out[i] = a * avaliarPerfil(p, r).z + (1 - a) * alturas[i]!;
  }
  return out;
}
