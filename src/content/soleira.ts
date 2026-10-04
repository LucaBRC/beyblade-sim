// claude---(soleira-ajuste)
// A soleira dos bolsos como ajuste (`estadios.<id>.soleira`, hoje só o arena): o mapa gerado traz a soleira assada e o
// perfil de 1 mm (pipeline/soleira-arena.ts); aqui somamos (valor − assada) × perfil à grade, sem regerar o mapa.
// Valor igual ao assado: nada é somado (a grade sai bit a bit igual). Só + − × (regra 7 do docs/agentes/LEIA-ME.md).
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';
import type { AlturasGeradas } from './formatos-gerados.ts';
import type { Estadio } from './tipos.ts';

const decodificar = (b64: string): DataView => {
  const texto = atob(b64);
  const bytes = new Uint8Array(texto.length);
  for (let i = 0; i < texto.length; i++) bytes[i] = texto.charCodeAt(i);
  return new DataView(bytes.buffer);
};

/** A soleira efetiva do estádio em mm (tuning ou meio da faixa), ou null se ele não tem o ajuste. */
export function soleiraMm(id: string, estadio: Estadio, grade: AlturasGeradas, tuning: Dados['tuning']): number | null {
  if (!estadio.soleira) return null;
  if (!grade.soleira) throw new Error(`estádio '${id}': 'soleira' pede o perfil no mapa gerado (alturas '${estadio.alturas}' não tem)`);
  return resolver(estadio.soleira, `estadios.${id}.soleira`, tuning) * 1000;
}

/**
 * Soma (valor − assada) × perfil às `alturas` (m, já com a escala vertical `kh` em m/mm). Nada a fazer sem o ajuste ou
 * com o valor assado.
 */
export function aplicarSoleira(alturas: Float64Array, id: string, estadio: Estadio, grade: AlturasGeradas, tuning: Dados['tuning'], kh: number): void {
  const mm = soleiraMm(id, estadio, grade, tuning);
  const s = grade.soleira;
  if (mm === null || !s || mm === s.assadaMm) return;
  const indices = decodificar(s.indices), valores = decodificar(s.valores);
  const total = indices.byteLength / 4;
  if (valores.byteLength !== total * 2) throw new Error(`estádio '${id}': perfil da soleira com ${total} índices e ${valores.byteLength / 2} valores`);
  const fator = (mm - s.assadaMm) * s.unidade * kh;
  for (let j = 0; j < total; j++) {
    const k = indices.getUint32(j * 4, true);
    if (k >= alturas.length) throw new Error(`estádio '${id}': índice ${k} do perfil da soleira fora da grade`);
    alturas[k] = alturas[k]! + valores.getUint16(j * 2, true) * fator;
  }
}
