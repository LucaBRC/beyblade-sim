// claude---(content-fixtures-teste)
// Conjunto mínimo válido em memória: cilindros analíticos no lugar das malhas reais.
// claude---(ponta-johnson) sem faixaGraus
import { bey, clearWheel, estadio, face, faixa, faixaMm, fisica, fonte, g, metalWheel, mm, num, tip, track } from '../../src/content/autoria.ts';
import type { Geometria } from '../../src/content/formatos-gerados.ts';

const F = fonte('medicao', 'teste');

export interface Cilindro { id: string; raio: number; altura: number; yMin: number; gramas: number }
/** Cilindros em metros; yMin é a base no quadro da malha (arbitrário de propósito). */
export const CILINDROS = {
  tip: { id: 'g-tip', raio: 0.003, altura: 0.008, yMin: 0.002, gramas: 0.7 },
  track: { id: 'g-track', raio: 0.008, altura: 0.0105, yMin: -0.05, gramas: 1.1 },
  mw: { id: 'g-mw', raio: 0.023, altura: 0.006, yMin: 0, gramas: 30.4 },
  cw: { id: 'g-cw', raio: 0.021, altura: 0.002, yMin: 0.01, gramas: 2.9 },
  face: { id: 'g-face', raio: 0.005, altura: 0.003, yMin: 0, gramas: 1.0 },
} satisfies Record<string, Cilindro>;

export function geometriaCilindro(c: Cilindro): Geometria {
  const volume = Math.PI * c.raio ** 2 * c.altura;
  const lateral = (volume * (3 * c.raio ** 2 + c.altura ** 2)) / 12;
  return {
    id: c.id, origem: 'sintetico', volume,
    centro: { x: 0, y: c.yMin + c.altura / 2, z: 0 },
    inerciaPorDensidade: { xx: lateral, yy: (volume * c.raio ** 2) / 2, zz: lateral, xy: 0, yz: 0, xz: 0 },
    yMin: c.yMin, yMax: c.yMin + c.altura, raioMax: c.raio,
  };
}

/** Grade 3×3, passo 10 mm, origem −10 mm, unidade 0,5 mm; valores 0..8. */
export function base64Grade(): string {
  const bytes = new Uint8Array(18);
  const vista = new DataView(bytes.buffer);
  for (let i = 0; i < 9; i++) vista.setUint16(i * 2, i, true);
  return Buffer.from(bytes).toString('base64');
}

const mod = (valor: unknown) => ({ default: valor });
// claude---(content-1b)
const par = (a0: number, a1: number, r0: number, r1: number) => ({
  atrito: faixa(a0, a1, fonte('literatura', 'teste')), restituicao: faixa(r0, r1, fonte('estimativa', 'teste')),
});

export function modulosMinimos(): Record<string, unknown> {
  const m: Record<string, unknown> = {};
  for (const c of Object.values(CILINDROS)) m[`/data/geometria/${c.id}.gerado.ts`] = mod(geometriaCilindro(c));
  const peca = (id: string, c: Cilindro) => ({ id, nome: id, massa: g(c.gramas, F), geometria: c.id });
  m['/data/parts/tips/lf.ts'] = mod(tip({
    ...peca('lf', CILINDROS.tip), forma: 'flat', raio: mm(3, F),
    atrito: faixa(0.1, 0.45, fonte('literatura', 'teste')), raioGiro: faixaMm(0.1, 0.5, fonte('estimativa', 'teste')),
  }));
  m['/data/parts/tracks/t1.ts'] = mod(track({ ...peca('t1', CILINDROS.track), altura: mm(10.5, F) }));
  m['/data/parts/metal-wheels/mw1.ts'] = mod(metalWheel(peca('mw1', CILINDROS.mw)));
  m['/data/parts/clear-wheels/cw1.ts'] = mod(clearWheel(peca('cw1', CILINDROS.cw)));
  m['/data/parts/faces/f1.ts'] = mod(face(peca('f1', CILINDROS.face)));
  m['/data/beys/b1.ts'] = mod(bey({
    id: 'b1', nome: 'B1', sentido: 'direita', alturaDaRoda: mm(15, F),
    tipo: 'ataque', fonteTipo: F, // claude---(janela-arcade)
    pecas: { face: 'f1', clearWheel: 'cw1', metalWheel: 'mw1', track: 't1', tip: 'lf' },
  }));
  // claude---(content-1b) raioFora e materiais passaram a ser obrigatórios
  // claude---(arena-contato) e o contato do contorno com o estádio
  const parEstadio = { atrito: faixa(0.1, 0.3, F), restituicao: faixa(0.4, 0.6, F) };
  m['/data/estadios/e1.ts'] = mod(estadio({
    id: 'e1', nome: 'E1', alturas: 'e1', escala: num(1, F), margemFora: faixaMm(3, 10, F), // claude---(estadio-real)
    contato: { metal: parEstadio, plastico: parEstadio, borracha: parEstadio },
  }));
  m['/data/estadios/e1.alturas.gerado.ts'] = mod({
    id: 'e1', origem: 'sintetico', n: 3, passoMm: 10, origemMm: -10, unidadeMm: 0.5, sigmaMm: 0, malhas: ['x'],
    base64: base64Grade(),
  });
  const e = fonte('estimativa', 'teste');
  m['/data/fisica.ts'] = mod(fisica({
    arFormato: faixa(1, 8, e), restituicao: faixa(0.1, 0.4, e),
    lancadorRpm: faixa(400, 600, e),
    // claude---(content-1b)
    materiais: {
      'metal-metal': par(0.2, 0.5, 0.3, 0.7), 'metal-plastico': par(0.2, 0.45, 0.3, 0.6),
      'metal-borracha': par(0.6, 1.2, 0.1, 0.4), 'plastico-plastico': par(0.25, 0.5, 0.3, 0.6),
      'plastico-borracha': par(0.6, 1.2, 0.1, 0.4), 'borracha-borracha': par(0.6, 1.2, 0.1, 0.4),
    },
    // claude---(ponta-johnson) a rigidez de inclinação da ponta plana sai do E* do par ponta × estádio
    elasticidade: {
      plastico: { E: num(3e9, F), nu: num(0.4, F) }, borracha: { E: num(6e6, F), nu: num(0.5, F) }, metal: { E: num(90e9, F), nu: num(0.3, F) },
    },
  }));
  return m;
}
