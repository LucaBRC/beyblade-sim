// claude---(oficina-visual)
// Material de reserva ("sem cor"): o do `materiais.py` quando a malha não tem textura nem cor da paleta (COR_PADRAO, plástico escuro
// 0,14 / 0,15 / 0,18 sRGB). Um glb com ele é peça que ninguém pintou: o gerador de peças para, e o teste confere.
import type { Glb } from './glb.ts';

const linear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
/** COR_PADRAO de pipeline/blender/materiais.py, em linear (o que o glTF guarda). */
export const COR_RESERVA_LINEAR: readonly number[] = [0.14, 0.15, 0.18].map(linear);

interface MaterialGltf { name?: string; pbrMetallicRoughness?: { baseColorFactor?: number[]; baseColorTexture?: unknown } }

/** Nomes dos materiais do glb que são a cor de reserva (sem textura de cor e com o fator igual ao da reserva). */
export function materiaisSemCor(g: Glb): string[] {
  const materiais = (g.json.materials as MaterialGltf[] | undefined) ?? [];
  return materiais.filter((m) => {
    const p = m.pbrMetallicRoughness;
    if (p?.baseColorTexture !== undefined) return false;
    const f = p?.baseColorFactor ?? [1, 1, 1];
    return COR_RESERVA_LINEAR.every((c, i) => Math.abs(f[i]! - c) < 2e-3);
  }).map((m) => m.name ?? '(sem nome)');
}
