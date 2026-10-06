// claude---(leva-thingiverse)
// Orienta as malhas do Thingiverse (ver pecas-thingiverse.ts) e grava o STL de física de cada uma:
//   node pipeline/orientar-thingiverse.ts            (grava e imprime as medidas; precisa do acervo)
// Rotação própria (det +1, sem espelhar), o eixo (x, z) no centroide do volume (peça com simetria de n lados: o centroide cai no eixo;
// a placa do autor tem peças deslocadas) e o fundo em y = 0.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { juntar, lerStl, limites, transformar } from './malha.ts';
import type { Malha } from './malha.ts';
import { aberturaPercentual, propriedadesMassa } from './massa.ts';
import { propriedadesMassaVoxel } from './massa-voxel.ts';
import { LIMIAR_ABERTURA_PERCENTUAL } from './propriedades.ts';
import { ACERVO } from './fontes.ts';
import { PECAS_THINGIVERSE, arquivoFisica } from './pecas-thingiverse.ts';
import type { PecaThingiverse } from './pecas-thingiverse.ts';

const IMPRIMIVEIS = 'malhas-imprimiveis';
const malha = (triangulos: Float64Array): Malha => ({ nome: 'x', triangulos });

/** STL binário (84 bytes de cabeçalho + 50 por triângulo; a normal sai do produto vetorial, anti-horário visto de fora). */
export function escreverStl(tri: Float64Array, nome: string): Uint8Array {
  const n = tri.length / 9;
  const buf = new Uint8Array(84 + 50 * n);
  const dv = new DataView(buf.buffer);
  buf.set(new TextEncoder().encode(nome.slice(0, 80)));
  dv.setUint32(80, n, true);
  for (let t = 0; t < n; t++) {
    const v = tri.subarray(9 * t, 9 * t + 9);
    const [ax, ay, az, bx, by, bz] = [v[3]! - v[0]!, v[4]! - v[1]!, v[5]! - v[2]!, v[6]! - v[0]!, v[7]! - v[1]!, v[8]! - v[2]!];
    const c = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
    const l = Math.sqrt(c[0]! ** 2 + c[1]! ** 2 + c[2]! ** 2) || 1;
    const o = 84 + 50 * t;
    for (let k = 0; k < 3; k++) dv.setFloat32(o + 4 * k, c[k]! / l, true);
    for (let k = 0; k < 9; k++) dv.setFloat32(o + 12 + 4 * k, v[k]!, true);
  }
  return buf;
}

/** Roda para Y para cima (det +1), leva o centroide do conjunto a x = z = 0 e o fundo do conjunto a y = 0; cada parte leva a mesma translação. */
export function orientar(partes: readonly Float64Array[], modo: PecaThingiverse['modo']): { total: Float64Array; partes: Float64Array[] } {
  const girar = modo === 'reto' ? (x: number, y: number, z: number) => [x, z, -y] as const : (x: number, y: number, z: number) => [x, -z, y] as const;
  const giradas = partes.map((t) => transformar(malha(t), girar));
  const conjunto = juntar(giradas);
  // malha aberta (o rip de jogo): o centroide pela divergência erra décimos de mm; vai por voxel (0,5 mm basta para o eixo), como o pipeline de geometria
  const aberta = aberturaPercentual(conjunto) > LIMIAR_ABERTURA_PERCENTUAL;
  const { centro } = aberta ? propriedadesMassaVoxel(conjunto, 0.5) : propriedadesMassa(conjunto);
  const yMin = limites(conjunto).min[1];
  // arredonda a 0,1 µm: o float32 do STL (16,0000019 mm numa peça de 16 mm) faria o contorno terminar numa fatia de 2 nm, que o esquema recusa (y0 < y1)
  const r = (v: number): number => Math.round(v * 1e4) / 1e4;
  const prontas = giradas.map((m) => transformar(m, (x, y, z) => [r(x - centro.x), r(y - yMin), r(z - centro.z)]).triangulos);
  return { total: juntar(prontas.map(malha)), partes: prontas };
}

export function orientarPeca(p: PecaThingiverse, acervo = ACERVO): { total: Float64Array; partes: Float64Array[] } {
  return orientar(p.origem.map((o) => lerStl(readFileSync(join(acervo, IMPRIMIVEIS, o))).triangulos), p.modo);
}

if (process.argv[1]?.endsWith('orientar-thingiverse.ts')) {
  for (const p of PECAS_THINGIVERSE) {
    const { total: tri, partes } = orientarPeca(p);
    const m = propriedadesMassa(tri), c = limites(tri);
    const destino = join(ACERVO, arquivoFisica(p));
    mkdirSync(dirname(destino), { recursive: true });
    writeFileSync(destino, escreverStl(tri, p.id));
    // peça de várias malhas: cada região de contato num STL à parte (o material de cada uma), no mesmo quadro
    p.partes?.forEach((nome, k) => writeFileSync(join(dirname(destino), `${p.id}-${nome}.stl`), escreverStl(partes[k]!, `${p.id}-${nome}`)));
    const dim = [0, 1, 2].map((k) => (c.max[k]! - c.min[k]!).toFixed(3));
    console.log(
      `${p.id.padEnd(18)} tri ${
        String(tri.length / 9).padStart(6)
      }  caixa ${dim.join(' x ')} mm  volume ${m.volume.toFixed(1)} mm3  raioMax ${m.raioMax.toFixed(3)}  yMin ${m.yMin.toFixed(4)}`
    );
  }
}
