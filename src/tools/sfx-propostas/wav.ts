// claude---(sfx-novo)
// WAV PCM de/para Float32 (só Node). Tudo nas propostas roda a 48 kHz: os sons do acervo vêm a 44,1 kHz e são
// reamostrados na entrada, então a ponderação K do loudness usa os coeficientes publicados para 48 kHz.

export const TAXA = 48000;

export interface Som {
  readonly taxa: number;
  /** um Float32Array por canal, mesmo comprimento */
  readonly canais: Float32Array[];
}

/** Lê PCM 8/16/24/32 bits ou float 32. Lança erro em formato que não conhece. */
export function lerWav(buf: Uint8Array): Som {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const tag = (o: number) => String.fromCharCode(buf[o]!, buf[o + 1]!, buf[o + 2]!, buf[o + 3]!);
  if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE') throw new Error('não é WAV RIFF');
  let o = 12, formato = 0, nc = 0, taxa = 0, bits = 0;
  let dados: { ini: number; tam: number } | null = null;
  while (o + 8 <= buf.length) {
    const id = tag(o), tam = dv.getUint32(o + 4, true);
    if (id === 'fmt ') {
      formato = dv.getUint16(o + 8, true); nc = dv.getUint16(o + 10, true);
      taxa = dv.getUint32(o + 12, true); bits = dv.getUint16(o + 22, true);
      if (formato === 0xfffe) formato = dv.getUint16(o + 32, true); // WAVE_FORMAT_EXTENSIBLE: subtipo
    } else if (id === 'data') dados = { ini: o + 8, tam: Math.min(tam, buf.length - o - 8) };
    o += 8 + tam + (tam & 1);
  }
  if (!dados || nc === 0) throw new Error('WAV sem fmt ou data');
  const passo = bits / 8, n = Math.floor(dados.tam / (passo * nc));
  const canais = Array.from({ length: nc }, () => new Float32Array(n));
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < nc; c++) {
      const p = dados.ini + (i * nc + c) * passo;
      let x: number;
      if (formato === 3 && bits === 32) x = dv.getFloat32(p, true);
      else if (formato !== 1) throw new Error(`formato WAV ${formato} não suportado`);
      else if (bits === 16) x = dv.getInt16(p, true) / 32768;
      else if (bits === 8) x = (dv.getUint8(p) - 128) / 128;
      else if (bits === 24) x = ((dv.getUint8(p) | (dv.getUint8(p + 1) << 8) | (dv.getInt8(p + 2) << 16))) / 8388608;
      else if (bits === 32) x = dv.getInt32(p, true) / 2147483648;
      else throw new Error(`${bits} bits não suportado`);
      canais[c]![i] = x;
    }
  }
  return { taxa, canais };
}

/** Quantiza para 16 bits (arredonda e satura em ±32767). */
export function quantizar16(x: number): number {
  const v = Math.round(x * 32767);
  return v > 32767 ? 32767 : v < -32768 ? -32768 : v;
}

export function gravarWav(s: Som): Uint8Array {
  const nc = s.canais.length, n = s.canais[0]!.length, tam = n * nc * 2;
  const buf = new Uint8Array(44 + tam), dv = new DataView(buf.buffer);
  const escrever = (o: number, t: string) => { for (let i = 0; i < 4; i++) buf[o + i] = t.charCodeAt(i); };
  escrever(0, 'RIFF'); dv.setUint32(4, 36 + tam, true); escrever(8, 'WAVE');
  escrever(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, nc, true);
  dv.setUint32(24, s.taxa, true); dv.setUint32(28, s.taxa * nc * 2, true); dv.setUint16(32, nc * 2, true); dv.setUint16(34, 16, true);
  escrever(36, 'data'); dv.setUint32(40, tam, true);
  for (let i = 0; i < n; i++) for (let c = 0; c < nc; c++) dv.setInt16(44 + (i * nc + c) * 2, quantizar16(s.canais[c]![i]!), true);
  return buf;
}

/** Média dos canais. */
export function mono(s: Som): Float32Array {
  const n = s.canais[0]!.length, out = new Float32Array(n);
  for (const c of s.canais) for (let i = 0; i < n; i++) out[i]! += c[i]! / s.canais.length;
  return out;
}

/**
 * Reamostra por interpolação cúbica (Hermite). `fator` > 1 toca mais rápido (pitch sobe), como o playbackRate
 * do Web Audio: o resultado dura n / (fator · para/de) amostras.
 */
export function reamostrar(x: Float32Array, de: number, para: number, fator = 1): Float32Array {
  const passo = (de / para) * fator, n = Math.max(1, Math.floor((x.length - 1) / passo));
  const out = new Float32Array(n);
  for (let k = 0; k < n; k++) out[k] = lerEm(x, k * passo);
  return out;
}

/** Amostra na posição fracionária `t` (Hermite cúbica). `circular`: o índice dá a volta (leitura de loop). */
export function lerEm(x: Float32Array, t: number, circular = false): number {
  const n = x.length, i = Math.floor(t), f = t - i;
  const em = (j: number) => x[circular ? ((j % n) + n) % n : j < 0 ? 0 : j >= n ? n - 1 : j]!;
  const y0 = em(i - 1), y1 = em(i), y2 = em(i + 1), y3 = em(i + 2);
  const c1 = 0.5 * (y2 - y0), c2 = y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3, c3 = 0.5 * (y3 - y0) + 1.5 * (y1 - y2);
  return ((c3 * f + c2) * f + c1) * f + y1;
}
