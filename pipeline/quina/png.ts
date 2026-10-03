// claude---(assets-medida)
// Escreve um PNG RGB 8 bits sem janela e sem dependência (zlib do Node). Só para imagens de diagnóstico.
import { crc32, deflateSync } from 'node:zlib';

const bloco = (tipo: string, dados: Uint8Array): Buffer => {
  const t = Buffer.from(tipo, 'latin1');
  const n = Buffer.alloc(4), c = Buffer.alloc(4);
  n.writeUInt32BE(dados.length);
  c.writeUInt32BE(crc32(Buffer.concat([t, dados])));
  return Buffer.concat([n, t, dados, c]);
};

/** `rgb`: largura × altura × 3 bytes, linha de cima primeiro. */
export function pngRgb(largura: number, altura: number, rgb: Uint8Array): Buffer {
  const cru = Buffer.alloc((largura * 3 + 1) * altura);
  for (let y = 0; y < altura; y++) cru.set(rgb.subarray(y * largura * 3, (y + 1) * largura * 3), y * (largura * 3 + 1) + 1);
  const cab = Buffer.alloc(13);
  cab.writeUInt32BE(largura, 0);
  cab.writeUInt32BE(altura, 4);
  cab[8] = 8; // 8 bits
  cab[9] = 2; // RGB
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', cab), bloco('IDAT', deflateSync(cru)), bloco('IEND', new Uint8Array(0))]);
}

/** Mapa de altura (n × n, índice iz·n + ix) em cores: azul (baixo) → amarelo (alto); iz cresce para baixo. */
export function pngAltura(alt: Float64Array, n: number, min: number, max: number): Buffer {
  const rgb = new Uint8Array(n * n * 3);
  for (let i = 0; i < n * n; i++) {
    const t = Math.max(0, Math.min(1, (alt[i]! - min) / (max - min || 1)));
    rgb[3 * i] = Math.round(255 * t);
    rgb[3 * i + 1] = Math.round(255 * Math.min(1, 1.6 * t));
    rgb[3 * i + 2] = Math.round(255 * (1 - t) * 0.8);
  }
  return pngRgb(n, n, rgb);
}
