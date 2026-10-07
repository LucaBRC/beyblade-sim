// claude---(oficina-visual)
// Um glb por peça de data/parts (public/modelos/pecas/<prefixo><id>.glb), pintado: o plano cobre toda peça, nenhuma sai com o material de
// "sem cor" de reserva e o quadro do glb é o da geometria da física. O plano e o detector de cor de reserva rodam sempre; o conteúdo dos
// glb só se o `npm run pipeline:modelos` já os gerou (como modelos-glb.test.ts: não exige o Blender).
import { describe, it, expect } from 'vitest';
import { COR_RESERVA_LINEAR, materiaisSemCor } from '../../pipeline/glb-cor.ts';
import type { Glb } from '../../pipeline/glb.ts';

describe('cor de reserva', () => {
  const glb = (materiais: object[]): Glb => (
    { json: { scenes: [], nodes: [], meshes: [], accessors: [], materials: materiais } as unknown as Glb['json'], bin: null }
  );
  it('acha o material sem textura com a COR_PADRAO do materiais.py e deixa passar o pintado', () => {
    const reserva = { name: 'reserva', pbrMetallicRoughness: { baseColorFactor: [...COR_RESERVA_LINEAR, 1] } };
    const pintado = { name: 'pintado', pbrMetallicRoughness: { baseColorFactor: [0.2, 0.01, 0.01, 1] } };
    const comTextura = { name: 'adesivo', pbrMetallicRoughness: { baseColorTexture: { index: 0 }, baseColorFactor: [...COR_RESERVA_LINEAR, 1] } };
    expect(materiaisSemCor(glb([reserva, pintado, comTextura]))).toEqual(['reserva']);
  });
});
