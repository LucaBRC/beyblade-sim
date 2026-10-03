// claude---(content-compilar-estadio)
// Decodifica a grade de alturas de um estádio para metros, com a escala do estádio aplicada.
import { resolver } from './carregar.ts'; // claude---(estadio-real)
import type { Dados } from './carregar.ts';
import { relevoRessalto, validarRessalto } from './crista.ts'; // claude---(crista-ressalto)
import type { Ressalto } from '../core/ressalto.ts'; // claude---(crista-normal)
import { hypot } from '../core/trig/index.ts'; // claude---(troca-trig) trig própria

export interface EstadioCompilado {
  n: number;
  /** m */
  passo: number;
  /** coordenada x e z da amostra (0, 0), m */
  origem: number;
  /** n·n alturas em m; índice = iz·n + ix */
  alturas: Float64Array;
  /** claude---(crista-normal) a crista em m, JÁ SOMADA em `alturas`; o chão tira dos nós e soma a analítica na consulta */
  ressalto?: Ressalto;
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

  // claude---(estadio-real) Tornado Ridge: somada ao mapa gerado, em mm reais (resolvida com o tuning:
  // estadios.<id>.crista.altura|flancoDentro|flancoFora), e escalada junto com o resto; sem desfoque, para não achatar o pico
  const c = estadio.crista;
  const crista = c && {
    raio: c.raio.si * 1000,
    altura: resolver(c.altura, `estadios.${id}.crista.altura`, dados.tuning) * 1000,
    flancoDentro: resolver(c.flancoDentro, `estadios.${id}.crista.flancoDentro`, dados.tuning) * 1000, // claude---(crista-ressalto)
    flancoFora: resolver(c.flancoFora, `estadios.${id}.crista.flancoFora`, dados.tuning) * 1000,
  };
  if (crista) validarRessalto(crista); // claude---(crista-ressalto) faixas acopladas: sem vale e sem parede
  const alturas = new Float64Array(grade.n * grade.n);
  for (let i = 0; i < alturas.length; i++) {
    const x = grade.origemMm + (i % grade.n) * grade.passoMm, z = grade.origemMm + Math.floor(i / grade.n) * grade.passoMm;
    const relevo = crista ? relevoRessalto(hypot(x, z), crista) : 0; // claude---(crista-ressalto)
    alturas[i] = (vista.getUint16(i * 2, true) * grade.unidadeMm + relevo) * k;
  }
  return {
    n: grade.n, passo: grade.passoMm * k, origem: grade.origemMm * k, alturas,
    ...(crista ? { ressalto: { raio: crista.raio * k, altura: crista.altura * k, flancoDentro: crista.flancoDentro * k, flancoFora: crista.flancoFora * k } } : {}), // claude---(crista-normal)
  };
}
