// claude---(modos-malhas)
// O glb de cada modo com malha própria (a roda em outra pose, `geometriaDaRoda`, ou girada no eixo, `giroDaRoda`): o `npm run pipeline:modelos`
// instala public/modelos/<bey>--<modo>.glb ao lado do de fábrica, pela mesma pilha (glbNaPilha: os nós raiz são as peças do manifesto).
// A visão só pede o arquivo quando o modo é escolhido (src/tools/visao/modelo-do-modo.ts); faltou, usa o de fábrica. Não entra nos
// obrigatórios do pacote (electron/politica.cjs). Os de modo só de ponta ou de sentido não têm glb: a ponta e o giro não mudam o desenho da roda.
// fang-leone-w105r2f fica sem: o glb dele sai do dump (não está em MODELOS_PRONTOS) e cai no de fábrica.
// Duas formas de entrada: o caminho de um glb do acervo (a pose modelada no Blender), ou `{ no, graus }`, o glb de fábrica já instalado com o nó raiz
// `no` girado em y (o modo `giroDaRoda` que só gira a roda contra a ring: Meteo; serve também ao glb montado do dump, que não está no acervo).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from './fontes.ts';
import { gravarGlb, lerGlb, raizes } from './glb.ts';
import { glbNaPilha } from './modelos-prontos.ts';

/** O glb de fábrica com o nó raiz `no` girado `graus` em torno de y (o eixo de giro). */
export interface GiroDoNo { readonly no: string; readonly graus: number }
export type ModeloDeModo = string | GiroDoNo;

/** claude---(modos-malhas) o Meteo: a roda gira contra a ring 180° (= 60° pela simetria de 120°), o mesmo giroDaRoda da física (data/beys/*meteo*) */
const METEO: GiroDoNo = { no: 'mw-meteo', graus: 180 };

/** id do bey → id do modo → glb no acervo (relativo a ele), ou o giro de um nó do glb de fábrica. */
export const MODELOS_DE_MODO: Readonly<Record<string, Readonly<Record<string, ModeloDeModo>>>> = {
  'death-quetzalcoatl-125rdf': { defesa: 'modelagem/death-quetzalcoatl-125rdf/death-quetzalcoatl-125rdf-defesa.glb' },
  'duo-uranus-230wd': { ataque: 'modelagem/duo-uranus-230wd/duo-uranus-230wd-modo-trocado.glb' },
  'flash-sagittario-230wd': { ataque: 'modelagem/flash-sagittario-230wd/flash-sagittario-230wd-ataque.glb' },
  'phantom-orion-b-d': { ataque: 'modelagem/phantom-orion-b-d/phantom-orion-b-d-ataque.glb' },
  'omega-dragonis-85xf': { barrage: 'modelagem/omega-dragonis-85xf/omega-dragonis-85xf-barrage.glb' },
  'kreis-cygnus-145wd': { ataque: 'modelagem/kreis-cygnus-145wd/kreis-cygnus-145wd-ataque.glb' },
  'l-drago-destroy-f-s': { absorcao: 'modelagem/l-drago-destroy/l-drago-destroy-f-s-absorcao.glb' },
  'lightning-l-drago-100hf': { 'rapid-hit': 'modelagem/lightning-l-drago-100hf/lightning-l-drago-100hf-rapido.glb' },
  'fusion-hades-ad145swd': { defesa: 'modelagem/fusion-hades-ad145swd/fusion-hades-ad145swd-defesa.glb' },
  'fang-leone-130w2d': { counter: 'modelagem/fang-leone-130w2d/fang-leone-130w2d-counter.glb' },
  'diablo-nemesis-x-d': { ub: 'modelagem/diablo-stl/diablo-nemesis-x-d-ub.glb' },
  'meteo-l-drago-lw105lf': { assault: METEO },
  'meteo-l-drago-lw105lf-v2': { assault: METEO },
  'ultimate-meteo-l-drago-assault-85xf': { 'rapid-hit': METEO },
  'ultimate-meteo-l-drago-assault-85xf-bb123': { 'rapid-hit': METEO },
  'ultimate-meteo-l-drago-assault-85xf-supreme': { 'rapid-hit': METEO },
};

/** O glb com o nó raiz `no` girado em y (quatérnio [0, sen θ/2, 0, cos θ/2]); erro se o nó faltar ou já tiver rotação. */
export function girarNo(glb: Buffer, { no, graus }: GiroDoNo): Buffer {
  const g = lerGlb(glb), n = raizes(g.json).get(no);
  if (!n) throw new Error(`glb sem o nó raiz '${no}'`);
  if (n.rotation) throw new Error(`o nó '${no}' já tem rotação`);
  const m = (graus * Math.PI) / 360;
  n.rotation = [0, Math.sin(m), 0, Math.cos(m)];
  return gravarGlb(g);
}

/** Instala os glb de modo do bey; devolve os caminhos escritos (o glb do acervo que falta, ou o de fábrica ainda não instalado, fica de fora, sem erro). */
export function instalarModos(bey: string, saida: string): string[] {
  const escritos: string[] = [];
  for (const [modo, m] of Object.entries(MODELOS_DE_MODO[bey] ?? {})) {
    const fabrica = join(saida, `${bey}.glb`);
    if (typeof m === 'string' ? !existsSync(join(ACERVO, m)) : !existsSync(fabrica)) continue;
    const destino = join(saida, `${bey}--${modo}.glb`);
    writeFileSync(destino, typeof m === 'string' ? glbNaPilha(bey, m) : girarNo(readFileSync(fabrica), m));
    escritos.push(destino);
  }
  return escritos;
}
