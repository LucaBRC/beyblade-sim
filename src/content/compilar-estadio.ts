// claude---(content-compilar-estadio)
// Decodifica a grade de alturas de um estádio para metros, com a escala do estádio aplicada.
import { resolver } from './carregar.ts'; // claude---(estadio-real)
import type { Dados } from './carregar.ts';
import { relevoRessalto, validarRessalto } from './crista.ts'; // claude---(crista-ressalto)
import { relevoBacia, validarBacia } from './bacia.ts'; // claude---(bacia-bb10)
import { aplicarSoleira } from './soleira.ts'; // claude---(soleira-ajuste)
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
  /** claude---(f3-normal) fisica.normalGradienteExato ligado: o chão usa o gradiente exato da bilinear como normal */
  normalExata?: true;
}

// claude---(desempenho-boot) o catálogo (efetivosDasCompilacoes) compila a arena E a mesa de cada estádio, e as duas só LEEM a grade: dentro do escopo
// a grade sai uma vez por estádio. Fora do escopo (batalha, replay, bancada) nada muda: cada chamada devolve uma grade nova.
let ESCOPO: { readonly dados: Dados; readonly grades: Map<string, EstadioCompilado> } | null = null;

export function comGradesEmEscopo<T>(dados: Dados, f: () => T): T {
  const antes = ESCOPO;
  ESCOPO = { dados, grades: new Map() };
  try { return f(); } finally { ESCOPO = antes; }
}

export function compilarEstadio(id: string, dados: Dados): EstadioCompilado {
  if (ESCOPO?.dados !== dados) return compilarEstadioNovo(id, dados);
  let g = ESCOPO.grades.get(id);
  if (!g) { g = compilarEstadioNovo(id, dados); ESCOPO.grades.set(id, g); }
  return g;
}

function compilarEstadioNovo(id: string, dados: Dados): EstadioCompilado {
  const estadio = dados.estadios.get(id);
  if (!estadio) throw new Error(`estádio '${id}' não existe (ou foi recusado; ver Dados.erros)`);
  const grade = dados.alturas.get(estadio.alturas);
  if (!grade) throw new Error(`estádio '${id}': alturas '${estadio.alturas}' não existem`);

  const k = estadio.escala.si / 1000; // mm → m, com a escala
  const kh = k * (estadio.escalaAltura?.si ?? 1); // claude---(estadios-ajuste) alturas com o fator vertical (padrão 1: idêntico a k)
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
  // claude---(bacia-bb10) rebaixo central em mm reais (tuning: estadios.<id>.bacia.raio|profundidade), sem desfoque; acaba antes da crista
  const b = estadio.bacia;
  const bacia = b && {
    raioDisco: b.raioDisco.si * 1000,
    raio: resolver(b.raio, `estadios.${id}.bacia.raio`, dados.tuning) * 1000,
    profundidade: resolver(b.profundidade, `estadios.${id}.bacia.profundidade`, dados.tuning) * 1000,
  };
  if (bacia) validarBacia(bacia, crista ? crista.raio - crista.flancoDentro : Infinity);
  const alturas = new Float64Array(grade.n * grade.n);
  for (let i = 0; i < alturas.length; i++) {
    const x = grade.origemMm + (i % grade.n) * grade.passoMm, z = grade.origemMm + Math.floor(i / grade.n) * grade.passoMm;
    const r = hypot(x, z);
    const relevo = (crista ? relevoRessalto(r, crista) : 0) + (bacia ? relevoBacia(r, bacia) : 0); // claude---(crista-ressalto) claude---(bacia-bb10)
    alturas[i] = (vista.getUint16(i * 2, true) * grade.unidadeMm + relevo) * kh; // claude---(estadios-ajuste)
  }
  aplicarSoleira(alturas, id, estadio, grade, dados.tuning, kh); // claude---(soleira-ajuste) (valor − assada) × perfil; com o assado, nada
  return {
    n: grade.n, passo: grade.passoMm * k, origem: grade.origemMm * k, alturas,
    // claude---(f3-normal)
    ...(
      dados.fisica?.normalGradienteExato && resolver(
        dados.fisica.normalGradienteExato, 'fisica.normalGradienteExato', dados.tuning
      ) > 0.5 ? { normalExata: true as const } : {}
    ),
    // claude---(crista-normal)
    ...(
      crista ? {
        ressalto: { raio: crista.raio * k, altura: crista.altura * kh, flancoDentro: crista.flancoDentro * k, flancoFora: crista.flancoFora * k }
      } : {}
    ),
  };
}
