// claude---(nucleo-hash)
// FNV-1a de 32 bits sobre os bytes de uma lista de Float64. Serve para comparar estados do sim.

export function hashNumeros(numeros: readonly number[]): string {
  const dv = new DataView(new ArrayBuffer(8));
  let h = 0x811c9dc5;
  for (const n of numeros) {
    dv.setFloat64(0, n, true);
    for (let i = 0; i < 8; i++) {
      h ^= dv.getUint8(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
  }
  return h.toString(16).padStart(8, '0');
}
