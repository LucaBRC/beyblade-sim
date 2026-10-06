// claude---(pilha-assento)
// A pilha das 5 peças de um bey por assento (src/core/pilha-do-bey.ts), a partir das geometrias de data/. Em m.
// claude---(sistema-4d) bey de fundo 4D (sem track): 4 peças, a ponta é o fundo inteiro
import { PASSO_PERFIL_MM, decodificarPerfil, mapaDeCilindro } from '../core/assento.ts';
import type { MapaDeAltura } from '../core/assento.ts';
import { pilhaPorAssento } from '../core/pilha-do-bey.ts';
import type { DeslocamentosDaPilha, EntradaDaPilha, EntradasDaPilha } from '../core/pilha-do-bey.ts';
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';
import type { Geometria } from './formatos-gerados.ts';

export type { PecaDaPilha, DeslocamentosDaPilha } from '../core/pilha-do-bey.ts';

/** Topo e fundo por célula (mm): o perfil gerado ou, sem ele, um cilindro de raioMax (como o contorno sem dado). */
export function mapaDaPeca(geo: Geometria): MapaDeAltura {
  return geo.perfil ? decodificarPerfil(geo.perfil) : mapaDeCilindro(geo.raioMax * 1000, geo.yMin * 1000, geo.yMax * 1000, PASSO_PERFIL_MM);
}

const entradaDe = (g: Geometria): EntradaDaPilha => ({ yMinMm: g.yMin * 1000, mapa: mapaDaPeca(g) });

/** Deslocamento em y (m) de cada peça, do quadro dela ao quadro do bey; hR = fundo da borda da roda (r ≥ 16 mm) acima do
 * fundo da ponta (m). Sem `track` nas geometrias (fundo 4D), sem `track` na saída. */
// claude---(integra-stl) m claude---(integra-assets)
export function pilhaDasGeometrias(
  hR: number, geos: EntradasDaPilha<Geometria>, clearWheelSobARoda?: number, fixos?: { track?: number; face?: number }
): DeslocamentosDaPilha {
  const entrada = {
    ponta: entradaDe(geos.ponta), roda: entradaDe(geos.roda), clearWheel: entradaDe(geos.clearWheel), face: entradaDe(geos.face),
    ...(geos.track ? { track: entradaDe(geos.track) } : {}),
  };
  const mm = pilhaPorAssento(hR * 1000, entrada, undefined, clearWheelSobARoda === undefined ? undefined : clearWheelSobARoda * 1000, // claude---(integra-stl)
    // claude---(integra-assets)
    { ...(fixos?.track !== undefined ? { track: fixos.track * 1000 } : {}), ...(fixos?.face !== undefined ? { face: fixos.face * 1000 } : {}) });
  const dy: DeslocamentosDaPilha = { ponta: mm.ponta / 1000, roda: mm.roda / 1000, clearWheel: mm.clearWheel / 1000, face: mm.face / 1000 };
  if (mm.track !== undefined) dy.track = mm.track / 1000;
  return dy;
}

/** As geometrias das peças do bey (erro claro se faltar alguma) e o hR resolvido com o tuning. */
// claude---(integra-stl) sob claude---(integra-assets)
export function geometriasDoBey(id: string, dados: Dados): {
  hR: number; geos: EntradasDaPilha<Geometria>; sob?: number; fixos?: { track?: number; face?: number }
} {
  const bey = dados.beys.get(id);
  if (!bey) throw new Error(`bey '${id}' não existe (ou foi recusado; ver Dados.erros)`);
  const geo = (mapa: ReadonlyMap<string, { geometria: string }>, pid: string): Geometria => {
    const p = mapa.get(pid);
    if (!p) throw new Error(`bey '${id}': peça '${pid}' não existe`);
    const g = dados.geometrias.get(p.geometria);
    if (!g) throw new Error(`bey '${id}': geometria '${p.geometria}' não existe`);
    return g;
  };
  const p = bey.pecas;
  return {
    hR: resolver(bey.alturaDaRoda, `${bey.id}.alturaDaRoda`, dados.tuning),
    ...(bey.clearWheelSobARoda ? { sob: resolver(bey.clearWheelSobARoda, `${bey.id}.clearWheelSobARoda`, dados.tuning) } : {}), // claude---(integra-stl)
    ...(bey.trackSobARoda || bey.faceSobARoda ? { fixos: { // claude---(integra-assets)
      ...(bey.trackSobARoda ? { track: resolver(bey.trackSobARoda, `${bey.id}.trackSobARoda`, dados.tuning) } : {}),
      ...(bey.faceSobARoda ? { face: resolver(bey.faceSobARoda, `${bey.id}.faceSobARoda`, dados.tuning) } : {}),
    } } : {}),
    geos: {
      ponta: geo(dados.tips, p.tip), roda: geo(dados.metalWheels, p.metalWheel),
      clearWheel: geo(dados.clearWheels, p.clearWheel), face: geo(dados.faces, p.face),
      ...(p.track !== undefined ? { track: geo(dados.tracks, p.track) } : {}),
    },
  };
}

/** A pilha do bey `id` (m), a mesma que compilarBey usa. */
export function pilhaDoBey(id: string, dados: Dados): DeslocamentosDaPilha {
  const { hR, geos, sob, fixos } = geometriasDoBey(id, dados);
  return pilhaDasGeometrias(hR, geos, sob, fixos); // claude---(integra-stl) claude---(integra-assets)
}
