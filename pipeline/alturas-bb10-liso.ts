// claude---(tigela-lisa)
// Mapa de altura do estádio `bb10-liso`: o do BB-10 (data/estadios/bb10.alturas.gerado.ts) com a tigela trocada pelo perfil
// radial C2 de pipeline/perfil-tigela.ts. Não precisa do acervo: os 5 anéis do bb_1.obj estão na tabela abaixo (medidos em
// 03-10-2026, docs/superpowers/plans/2026-10-03-tigela-spline.md) e o resto (parede, saídas, vinco de 162 mm) vem do mapa do BB-10.
import { codificarUint16 } from './estadio.ts';
import { aplicarPerfil, escolherPerfil } from './perfil-tigela.ts';
import type { Anel, PerfilTigela } from './perfil-tigela.ts';
import type { AlturasGeradas } from '../src/content/formatos-gerados.ts';

/** mm. mesh0 (disco plano) a y = 11,362; mesh2 + mesh4 (a tigela): 5 anéis de 32 vértices, 11,25° um do outro. */
export const Z0_BB10 = 11.362;
export const ANEIS_BB10: readonly Anel[] = [
  { r: 95.43, y: 11.362, vertices: 32 }, { r: 116.84, y: 15.362, vertices: 32 }, { r: 137.39, y: 21.169, vertices: 32 },
  { r: 152.66, y: 29.009, vertices: 32 }, { r: 162.06, y: 37.515, vertices: 32 },
];
/** 2 µm (o mapa do BB-10 tem 10 µm): com 10 µm o gradiente por diferença central carrega ±5e-3 de ruído entre nós e o piso liso
 *  ganharia na circunferência um serrilhado maior que o das facetas que ele tira. Altura máxima 96,4 mm / 0,002 < 65 535. */
export const UNIDADE_LISO_MM = 0.002;
/** 3σ do desfoque do BB-10 (σ = 1,5 mm): daí até o último anel o mapa do BB-10 entra no lugar do perfil (vinco de 70° desfocado). */
export const FAIXA_EMENDA_MM = 4.5;

export function perfilBb10(): PerfilTigela {
  return escolherPerfil(ANEIS_BB10, Z0_BB10);
}

/** Uint16 little-endian em base64 → alturas (mm). */
export function decodificar(d: AlturasGeradas): Float64Array {
  const b = Buffer.from(d.base64, 'base64');
  return Float64Array.from({ length: d.n * d.n }, (_, i) => b.readUInt16LE(2 * i) * d.unidadeMm);
}

export function gerarAlturasBb10Liso(base: AlturasGeradas, perfil: PerfilTigela = perfilBb10()): { dados: AlturasGeradas; alturas: Float64Array } {
  const grade = { n: base.n, passo: base.passoMm, origem: base.origemMm };
  const alturas = aplicarPerfil(decodificar(base), grade, perfil, FAIXA_EMENDA_MM);
  const dados: AlturasGeradas = {
    ...base,
    id: 'bb10-liso',
    origem: `${base.origem}, tigela trocada pelo perfil C2 (ra ${perfil.ra} mm, ${perfil.nos.length - 1} segmentos; pipeline/perfil-tigela.ts)`,
    unidadeMm: UNIDADE_LISO_MM,
    base64: codificarUint16(alturas, UNIDADE_LISO_MM),
  };
  return { dados, alturas };
}
