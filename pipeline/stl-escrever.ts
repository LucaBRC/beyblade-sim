// claude---(oficina-visual)
// STL binário a partir dos triângulos já preparados (mm, 9 números por triângulo): leva ao Blender a malha que `preparar` mexeu
// (rotação, recentrar, escala), que o importador do Blender não reproduz sozinho. Normais zeradas (o Blender recalcula).
export function stlBinario(triangulos: Float64Array): Buffer {
  const n = triangulos.length / 9;
  const b = Buffer.alloc(84 + n * 50);
  b.write('claude---(oficina-visual)', 0, 'latin1');
  b.writeUInt32LE(n, 80);
  for (let t = 0; t < n; t++) {
    const base = 84 + t * 50;
    for (let k = 0; k < 9; k++) b.writeFloatLE(triangulos[t * 9 + k]!, base + 12 + k * 4);
  }
  return b;
}
