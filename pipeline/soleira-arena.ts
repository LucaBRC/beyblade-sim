// claude---(soleira-ajuste)
// Perfil da soleira do arena normalizado: quanto 1 mm de soleira sobe cada célula do mapa, depois do mesmo desfoque.
// A soleira entra linear em `alturaArena` (relevoSoleira ∝ altura) e o desfoque é linear, então a compilação soma
// (valor − assada) × perfil à grade assada (src/content/soleira.ts) e o ajuste `estadios.arena.soleira` não regera o mapa.
import { desfocar } from './estadio.ts';
import type { RelevoAjustavel } from '../src/content/formatos-gerados.ts';
import { GRADE_ARENA, PERFIL_ARENA as P, SIGMA_MM, noBolso, relevoSoleira } from './alturas-arena.ts';

/** valor de 1 unidade do Uint16 do perfil (mm de relevo por mm de soleira): o pico ~1 cabe com folga (65535 × 2e-5 = 1,31) */
export const UNIDADE_PERFIL = 2e-5;

/** O perfil denso (n·n), em mm de relevo por mm de soleira. */
export function perfilSoleira(): Float64Array {
  const { n, passo, origem } = GRADE_ARENA;
  const bruta = new Float64Array(n * n);
  for (let iz = 0; iz < n; iz++) {
    for (let ix = 0; ix < n; ix++) {
      const x = origem + ix * passo, z = origem + iz * passo;
      // o mesmo caminho de alturaArena: a soleira só existe no setor do bolso, somada à tigela e à rampa
      if (noBolso(Math.atan2(z, x))) bruta[iz * n + ix] = relevoSoleira(Math.hypot(x, z) - P.raio) / P.soleira.altura;
    }
  }
  return desfocar(bruta, n, SIGMA_MM / passo);
}

/** O perfil esparso (só as células que não arredondam para 0), no formato do mapa gerado. */
export function perfilSoleiraGerado(): RelevoAjustavel {
  const denso = perfilSoleira();
  const indices: number[] = [], valores: number[] = [];
  denso.forEach((v, i) => {
    const u = Math.round(v / UNIDADE_PERFIL);
    if (u === 0) return;
    if (!(u > 0 && u <= 65535)) throw new Error(`perfil da soleira ${v} (índice ${i}) fora do Uint16`);
    indices.push(i); valores.push(u);
  });
  const bi = Buffer.alloc(indices.length * 4), bv = Buffer.alloc(valores.length * 2);
  indices.forEach((k, j) => { bi.writeUInt32LE(k, j * 4); bv.writeUInt16LE(valores[j]!, j * 2); });
  return { assadaMm: P.soleira.altura, unidade: UNIDADE_PERFIL, indices: bi.toString('base64'), valores: bv.toString('base64') };
}
