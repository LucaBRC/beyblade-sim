// claude---(sim-chao)
// Chão a partir de uma grade de alturas: altura bilinear; normal bilinear dos gradientes dos nós
// (diferença central), que é contínua entre células. Fora da grade o chão está 1 m abaixo.
// claude---(crista-normal) Com `ressalto`, chão composto: a grade guarda a base lisa e a crista (mais estreita que a
// grade) entra analítica na altura e na normal, pela mesma fórmula; sem ele, os bits de sempre.

import { UP, ZERO } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import { relevoRessalto } from '../core/ressalto.ts'; // claude---(crista-normal)
import type { Ressalto, RelevoComDerivada } from '../core/ressalto.ts';
import type { Chao, AmostraChao } from './chao.ts';

export interface Grade {
  /** amostras por lado; índice = iz·n + ix */
  readonly n: number;
  /** espaçamento, m */
  readonly passo: number;
  /** x e z da amostra (0, 0), m */
  readonly origem: number;
  /** alturas, m */
  readonly alturas: Float64Array;
  /** claude---(crista-normal) presente = este relevo JÁ está somado em `alturas` (m). O chão o tira dos nós e o soma
   * analítico na consulta, com a derivada exata. Quem troca `alturas` de uma grade com ressalto tem de manter a regra. */
  readonly ressalto?: Ressalto;
  /**
   * claude---(f3-normal) fisica.normalGradienteExato: a normal é o gradiente exato da bilinear da célula (o mesmo que dá a altura), não a bilinear dos
   * gradientes dos nós; ausente = a de sempre
   */
  readonly normalExata?: boolean;
}

export const FORA_DA_GRADE = -1;

// claude---(perf-chao)
// Caminho quente sem alocação de célula/temporários; mesma ordem das operações em ponto flutuante do
// código anterior, então os bits são idênticos (tests/sim/chao-bits.test.ts).
export function criarChaoGrade(g: Grade): Chao {
  const { n, passo, origem, ressalto, normalExata } = g; // claude---(f3-normal)
  // claude---(crista-normal) sem ressalto, o vetor vivo de sempre (bits idênticos); com ele, a base lisa (alturas − relevo)
  const alturas = ressalto ? semRessalto(g, ressalto) : g.alturas;
  const rel: RelevoComDerivada = { valor: 0, deriv: 0 };
  const rDentro = ressalto ? Math.max(0, ressalto.raio - ressalto.flancoDentro) : 0;
  const rFora = ressalto ? ressalto.raio + ressalto.flancoFora : 0;
  const r2Dentro = rDentro * rDentro, r2Fora = rFora * rFora;
  /** relevo em (x, z) em `rel` (deriv já dividida por r); false fora do anel, sem sqrt */
  function noAnel(x: number, z: number): boolean {
    const r2 = x * x + z * z;
    if (!(r2 > r2Dentro && r2 < r2Fora)) return false;
    const r = Math.sqrt(r2);
    relevoRessalto(r, ressalto as Ressalto, rel);
    rel.deriv /= r;
    return true;
  }
  const gx = new Float64Array(n * n);
  const gz = new Float64Array(n * n);
  const h = (ix: number, iz: number): number =>
    alturas[Math.min(n - 1, Math.max(0, iz)) * n + Math.min(n - 1, Math.max(0, ix))] as number;
  for (let iz = 0; iz < n; iz++) {
    for (let ix = 0; ix < n; ix++) {
      gx[iz * n + ix] = (h(ix + 1, iz) - h(ix - 1, iz)) / (2 * passo);
      gz[iz * n + ix] = (h(ix, iz + 1) - h(ix, iz - 1)) / (2 * passo);
    }
  }

  // A célula (índice i e pesos fx, fz) é calculada UMA vez por consulta, em variáveis locais de cada função
  // (registradores, nada de objeto); `bilinear` recebe os pesos por argumento.
  function bilinear(a: Float64Array, i: number, fx: number, fz: number): number {
    const a00 = a[i] as number, a10 = a[i + 1] as number;
    const a01 = a[i + n] as number, a11 = a[i + n + 1] as number;
    return (a00 * (1 - fx) + a10 * fx) * (1 - fz) + (a01 * (1 - fx) + a11 * fx) * fz;
  }

  // claude---(f3-normal) ∂h/∂x e ∂h/∂z da bilinear da célula (pesos fz e fx = os da altura), sobre a base lisa
  function dhx(i: number, fz: number): number {
    return (((alturas[i + 1] as number) - (alturas[i] as number)) * (1 - fz) + ((alturas[i + n + 1] as number) - (alturas[i + n] as number)) * fz) / passo;
  }
  function dhz(i: number, fx: number): number {
    return (
      ((alturas[i + n] as number) * (1 - fx) + (alturas[i + n + 1] as number) * fx) - ((alturas[i] as number) * (1 - fx) + (alturas[i + 1] as number) * fx)
    ) / passo;
  }

  return {
    altura(x, z) {
      const u = (x - origem) / passo;
      const w = (z - origem) / passo;
      if (!(u >= 0 && w >= 0 && u <= n - 1 && w <= n - 1)) return FORA_DA_GRADE;
      const ix = Math.min(n - 2, Math.floor(u));
      const iz = Math.min(n - 2, Math.floor(w));
      const hb = bilinear(alturas, iz * n + ix, u - ix, w - iz);
      return ressalto && noAnel(x, z) ? hb + rel.valor : hb; // claude---(crista-normal)
    },
    normal(x, z): Vec3 {
      const u = (x - origem) / passo;
      const w = (z - origem) / passo;
      if (!(u >= 0 && w >= 0 && u <= n - 1 && w <= n - 1)) return UP;
      const ix = Math.min(n - 2, Math.floor(u));
      const iz = Math.min(n - 2, Math.floor(w));
      const i = iz * n + ix, fx = u - ix, fz = w - iz;
      // (−bx, 1, −bz) normalizado como `norm`: dot em (x·x + y·y) + z·z, escala por 1/l
      let bx = normalExata ? dhx(i, fz) : bilinear(gx, i, fx, fz), bz = normalExata ? dhz(i, fx) : bilinear(gz, i, fx, fz); // claude---(f3-normal)
      if (ressalto && noAnel(x, z)) { bx += rel.deriv * x; bz += rel.deriv * z; } // claude---(crista-normal)
      const nx = -bx, nz = -bz;
      const l = Math.sqrt(nx * nx + 1 * 1 + nz * nz);
      if (!(l > 0)) return ZERO;
      const k = 1 / l;
      return { x: nx * k, y: 1 * k, z: nz * k };
    },
    /** Altura e normal numa consulta só (célula calculada uma vez, nada alocado); preenche `saida`. */
    alturaENormal(x, z, saida) {
      const u = (x - origem) / passo;
      const w = (z - origem) / passo;
      if (!(u >= 0 && w >= 0 && u <= n - 1 && w <= n - 1)) {
        saida.altura = FORA_DA_GRADE; saida.nx = UP.x; saida.ny = UP.y; saida.nz = UP.z;
        return;
      }
      const ix = Math.min(n - 2, Math.floor(u));
      const iz = Math.min(n - 2, Math.floor(w));
      const i = iz * n + ix, fx = u - ix, fz = w - iz;
      // claude---(crista-normal) o anel é consultado uma vez e vale para a altura e para a normal
      const dentro = ressalto ? noAnel(x, z) : false;
      let bx = normalExata ? dhx(i, fz) : bilinear(gx, i, fx, fz), bz = normalExata ? dhz(i, fx) : bilinear(gz, i, fx, fz); // claude---(f3-normal)
      if (dentro) { bx += rel.deriv * x; bz += rel.deriv * z; }
      const nx = -bx, nz = -bz;
      const l = Math.sqrt(nx * nx + 1 * 1 + nz * nz);
      const hb = bilinear(alturas, i, fx, fz);
      saida.altura = dentro ? hb + rel.valor : hb;
      if (l > 0) { const k = 1 / l; saida.nx = nx * k; saida.ny = 1 * k; saida.nz = nz * k; }
      else { saida.nx = 0; saida.ny = 0; saida.nz = 0; }
    },
  };
}

// claude---(crista-normal)
/** Cópia das alturas sem o relevo em cada nó (o resíduo da escala em ponto flutuante é ~1e-19 m). */
function semRessalto(g: Grade, c: Ressalto): Float64Array {
  const base = new Float64Array(g.alturas);
  const t: RelevoComDerivada = { valor: 0, deriv: 0 };
  for (let iz = 0; iz < g.n; iz++) {
    for (let ix = 0; ix < g.n; ix++) {
      const x = g.origem + ix * g.passo, z = g.origem + iz * g.passo;
      base[iz * g.n + ix] = (base[iz * g.n + ix] as number) - relevoRessalto(Math.sqrt(x * x + z * z), c, t).valor;
    }
  }
  return base;
}
