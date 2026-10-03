// claude---(pilha-assento)
// A pilha das 5 peças de um bey por assento (src/core/pilha-do-bey.ts), a partir das geometrias de data/. Em m.
import { PASSO_PERFIL_MM, decodificarPerfil, mapaDeCilindro } from '../core/assento.ts';
import type { MapaDeAltura } from '../core/assento.ts';
import { PECAS_DA_PILHA, pilhaPorAssento } from '../core/pilha-do-bey.ts';
import type { EntradaDaPilha, PecaDaPilha } from '../core/pilha-do-bey.ts';
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';
import type { Geometria } from './formatos-gerados.ts';

export type { PecaDaPilha } from '../core/pilha-do-bey.ts';

/** Topo e fundo por célula (mm): o perfil gerado ou, sem ele, um cilindro de raioMax (como o contorno sem dado). */
export function mapaDaPeca(geo: Geometria): MapaDeAltura {
  return geo.perfil ? decodificarPerfil(geo.perfil) : mapaDeCilindro(geo.raioMax * 1000, geo.yMin * 1000, geo.yMax * 1000, PASSO_PERFIL_MM);
}

/** Deslocamento em y (m) de cada peça, do quadro dela ao quadro do bey; hR = fundo da borda da roda (r ≥ 16 mm) acima do
 * fundo da ponta (m). */
export function pilhaDasGeometrias(hR: number, geos: Readonly<Record<PecaDaPilha, Geometria>>): Record<PecaDaPilha, number> {
  const entrada = {} as Record<PecaDaPilha, EntradaDaPilha>;
  for (const c of PECAS_DA_PILHA) entrada[c] = { yMinMm: geos[c].yMin * 1000, mapa: mapaDaPeca(geos[c]) };
  const mm = pilhaPorAssento(hR * 1000, entrada);
  const dy = {} as Record<PecaDaPilha, number>;
  for (const c of PECAS_DA_PILHA) dy[c] = mm[c] / 1000;
  return dy;
}

/** As geometrias das 5 peças do bey (erro claro se faltar alguma) e o hR resolvido com o tuning. */
export function geometriasDoBey(id: string, dados: Dados): { hR: number; geos: Record<PecaDaPilha, Geometria> } {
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
    geos: {
      ponta: geo(dados.tips, p.tip), track: geo(dados.tracks, p.track), roda: geo(dados.metalWheels, p.metalWheel),
      clearWheel: geo(dados.clearWheels, p.clearWheel), face: geo(dados.faces, p.face),
    },
  };
}

/** A pilha do bey `id` (m), a mesma que compilarBey usa. */
export function pilhaDoBey(id: string, dados: Dados): Record<PecaDaPilha, number> {
  const { hR, geos } = geometriasDoBey(id, dados);
  return pilhaDasGeometrias(hR, geos);
}
