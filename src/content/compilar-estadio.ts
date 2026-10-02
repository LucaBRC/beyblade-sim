// claude---(content-compilar-estadio)
// Decodifica a grade de alturas de um estádio para metros, com a escala do estádio aplicada.
import type { Dados } from './carregar.ts';

export interface EstadioCompilado {
  n: number;
  /** m */
  passo: number;
  /** coordenada x e z da amostra (0, 0), m */
  origem: number;
  /** n·n alturas em m; índice = iz·n + ix */
  alturas: Float64Array;
}

export function compilarEstadio(id: string, dados: Dados): EstadioCompilado {
  const estadio = dados.estadios.get(id);
  if (!estadio) throw new Error(`estádio '${id}' não existe (ou foi recusado; ver Dados.erros)`);
  const grade = dados.alturas.get(estadio.alturas);
  if (!grade) throw new Error(`estádio '${id}': alturas '${estadio.alturas}' não existem`);

  const k = estadio.escala.si / 1000; // mm → m, com a escala
  const texto = atob(grade.base64);
  const bytes = new Uint8Array(texto.length);
  for (let i = 0; i < texto.length; i++) bytes[i] = texto.charCodeAt(i);
  const vista = new DataView(bytes.buffer);

  const alturas = new Float64Array(grade.n * grade.n);
  for (let i = 0; i < alturas.length; i++) alturas[i] = vista.getUint16(i * 2, true) * grade.unidadeMm * k;
  return { n: grade.n, passo: grade.passoMm * k, origem: grade.origemMm * k, alturas };
}
