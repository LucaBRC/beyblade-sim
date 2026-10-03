// claude---(quina-pontas)
// Mede uma ponta plana: a_face por tolerância, quina (círculo), raio externo, resolução e θ*. Sem I/O.
import { perfilInferior, quinaDoPerfil } from './ajuste.ts';
import type { Par, Quina } from './ajuste.ts';
import { cobertura, suporte } from './face.ts';
import type { Suporte } from './face.ts';
import { thetaAutoconsistente, thetaFechado, thetaFixo } from './contato.ts';
import { raioExterno, verticesUnicos } from './vertices.ts';
import type { Eixo, Vert } from './vertices.ts';

export const TOLERANCIAS = [0.005, 0.01, 0.02, 0.05] as const;
/** Altura (mm) acima do ponto mais baixo em que se procura a parede lateral e a quina. */
export const JANELA_Y = 1.0;

export interface SpecPonta { readonly I1: number; readonly I3: number; readonly l: number; readonly raio: number } // SI

export interface Resultado {
  readonly nVertices: number;
  readonly yMinAbs: number;
  readonly rExt: number;
  readonly suportes: readonly { tol: number; s: Suporte }[];
  readonly cobertura: readonly { tol: number; aneis: readonly (readonly [number, number])[]; frac: readonly number[] }[];
  readonly quina: Quina;
  readonly perfil: readonly Par[];
  readonly nuvem: readonly Par[];
  /** θ* em graus; ρ em mm. null quando não há spec ou a varredura não cruza. */
  readonly theta: null | {
    k: number;
    l: number;
    comRaioSpec: number;
    comRExt: number;
    comAFace: readonly { tol: number; graus: number }[];
    /** fórmula fechada com a = ponto de tangência do círculo (cr) e r_q = R; só quando a quina é um arco só */
    fechado: { a: number; rq: number; graus: number } | null;
    auto: { graus: number; rho: number } | null;
  };
}

const graus = (r: number) => (r * 180) / Math.PI;

/** Pontos do perfil em formato Vert (x = r, z = 0) para o contato de uma ponta de revolução. */
const comoVert = (p: readonly Par[]): Vert[] => p.map(([r, y]) => ({ x: r, z: 0, y, r, fi: 0 }));

/** (r, y) dos vértices baixos, sem repetição a 0,01 mm (a malha tem dezenas de milhares de vértices por anel). */
function nuvemUnica(v: readonly Vert[]): Par[] {
  const m = new Map<string, Par>();
  for (const p of v) if (p.y <= 2) m.set(`${p.r.toFixed(2)},${p.y.toFixed(2)}`, [p.r, p.y]);
  return [...m.values()];
}

export function medirPonta(tri: Float64Array, eixo: Eixo, revolucao: boolean, spec: SpecPonta | null): Resultado {
  const { v, yMin, centro } = verticesUnicos(tri, eixo);
  const rExt = raioExterno(v, JANELA_Y);
  const perfil = perfilInferior(v, JANELA_Y);
  const quina = quinaDoPerfil(perfil, v, rExt);
  const passoAz = v.length > 20000 ? 10 : 5;
  const suportes = TOLERANCIAS.map((tol) => ({ tol, s: suporte(v, tol, revolucao ? 15 : 1) }));
  const aneis: [number, number][] = [];
  for (let r = 0; r < rExt - 1e-9; r += 0.25) aneis.push([r, Math.min(r + 0.25, rExt)]);
  const cob = TOLERANCIAS.map((tol) => ({ tol, aneis, frac: cobertura(tri, centro, yMin, tol, aneis) }));
  let theta: Resultado['theta'] = null;
  if (spec) {
    const k = spec.I1 / spec.I3, l = spec.l * 1e3;
    const baixos = v.filter((p) => p.y <= 1.5);
    // revolução: perfil em um azimute só; senão os vértices baixos (deduplicados em 0,01 mm) em `passoAz`
    const grade = new Map<string, Vert>();
    for (const p of baixos) grade.set(`${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`, p);
    const pts = revolucao ? comoVert(perfil) : [...grade.values()];
    const az = revolucao ? [0] : Array.from({ length: 360 / passoAz }, (_, i) => i * passoAz);
    const auto = thetaAutoconsistente(pts, k, l, az);
    const c = quina.janelas[0]!.circulo;
    const c0 = quina.resolvida && quina.concordam && c && Math.abs(c.cy - c.R) <= 0.1 * c.R ? c : null; // arco tangente ao plano
    theta = {
      k, l,
      comRaioSpec: graus(thetaFixo(k, spec.raio * 1e3, l)),
      comRExt: graus(thetaFixo(k, rExt, l)),
      comAFace: suportes.map(({ tol, s }) => ({ tol, graus: graus(thetaFixo(k, s.media, l)) })),
      fechado: c0 ? { a: c0.cr, rq: c0.R, graus: graus(thetaFechado(k, c0.cr, c0.R, l)) } : null,
      auto: auto ? { graus: graus(auto.theta), rho: auto.rho } : null,
    };
  }
  return { nVertices: v.length, yMinAbs: yMin, rExt, suportes, cobertura: cob, quina, perfil, nuvem: nuvemUnica(v), theta };
}
