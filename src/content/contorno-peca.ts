// claude---(content-contorno-peca)
// O contorno de UMA peça no quadro do bey: fatias do contorno gerado (data/contornos/) com o material
// de cada amostra, ou, sem contorno gerado, um cilindro com o raioMax da geometria.
import type { FaixaContorno, Material } from '../sim/bey-spec.ts';
import type { ContornoGerado, Geometria } from './formatos-gerados.ts';
import { contornoDeCilindros } from './contorno-cilindro.ts';

/** Uma peça pela chave que liga a geometria ao contorno (data/geometria/<id> e data/contornos/<id>). */
export interface PecaDoContorno {
  readonly id: string;
  readonly geo: Geometria;
  /** claude---(integra-stl) a peça girada no eixo, rad no sentido de θ (frame do 4D virado); múltiplo de 2π/n */
  readonly giro?: number;
  /** claude---(material-peca) material da peça; manda sobre o do encaixe (o `material` passado a fatiasDaPeca) */
  readonly material?: Material;
}

/** claude---(integra-stl) Amostras de giro (θ cresce de +x para +z); erro se o giro não cai numa amostra. */
function amostrasDeGiro(peca: PecaDoContorno, n: number): number {
  const s = ((peca.giro ?? 0) / (2 * Math.PI)) * n;
  if (Math.abs(s - Math.round(s)) > 1e-9) throw new Error(`contorno '${peca.id}': giro de ${peca.giro} rad não cai numa das ${n} amostras`);
  return ((Math.round(s) % n) + n) % n;
}

/** claude---(integra-stl) A amostra k da peça girada é a k − s da peça na pose da malha. */
const girar = <T>(xs: readonly T[], s: number): T[] => (s === 0 ? [...xs] : xs.map((_, k) => xs[(k - s + xs.length) % xs.length] as T));

/** A amostra é borracha quando a borracha chega a esta distância do raio da peça (m). */
export const TOLERANCIA_BORRACHA = 0.05e-3;

/**
 * Fatias da peça deslocadas `dy` (m) para o quadro do bey, com n amostras por volta.
 * Com contorno gerado: a amostra (fatia, ângulo) é `borracha` quando a borracha da fatia tem raio > 0
 * e chega a TOLERANCIA_BORRACHA do raio da peça; as demais têm o `material` da peça.
 * Sem contorno gerado: um cilindro de raioMax, todo do `material`.
 */
export function fatiasDaPeca(
  peca: PecaDoContorno,
  dy: number,
  material: Material,
  contornos: ReadonlyMap<string, ContornoGerado>,
  n: number,
): FaixaContorno[] {
  const gerado = contornos.get(peca.id);
  material = peca.material ?? material; // claude---(material-peca)
  if (!gerado) {
    return contornoDeCilindros([{ raio: peca.geo.raioMax, y0: peca.geo.yMin + dy, y1: peca.geo.yMax + dy, material }], n);
  }
  if (gerado.n !== n) throw new Error(`contorno '${peca.id}' tem n = ${gerado.n}, esperado ${n}`);
  const s = amostrasDeGiro(peca, n); // claude---(integra-stl)
  return gerado.faixas.map((f, i) => {
    const bor = gerado.borracha?.[i]?.raios;
    return {
      y0: f.y0 + dy,
      y1: f.y1 + dy,
      raios: girar(f.raios, s),
      materiais: girar(f.raios.map((r, k): Material => {
        const rb = bor?.[k] ?? 0;
        return rb > 0 && rb >= r - TOLERANCIA_BORRACHA ? 'borracha' : material;
      }), s),
    };
  });
}
