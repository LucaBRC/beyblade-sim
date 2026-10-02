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
}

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
  if (!gerado) {
    return contornoDeCilindros([{ raio: peca.geo.raioMax, y0: peca.geo.yMin + dy, y1: peca.geo.yMax + dy, material }], n);
  }
  if (gerado.n !== n) throw new Error(`contorno '${peca.id}' tem n = ${gerado.n}, esperado ${n}`);
  return gerado.faixas.map((f, i) => {
    const bor = gerado.borracha?.[i]?.raios;
    return {
      y0: f.y0 + dy,
      y1: f.y1 + dy,
      raios: f.raios,
      materiais: f.raios.map((r, k): Material => {
        const rb = bor?.[k] ?? 0;
        return rb > 0 && rb >= r - TOLERANCIA_BORRACHA ? 'borracha' : material;
      }),
    };
  });
}
