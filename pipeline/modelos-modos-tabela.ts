// claude---(modos-malhas)
// A tabela dos glb de modo, sem dependência (o portão e o pacote leem a lista sem carregar o pipeline): bey → modo → como o glb do modo sai.
// Quem instala é pipeline/modelos-modos.ts. Cada modo com malha própria (TEM_MALHA de src/tools/visao/modelo-do-modo.ts) tem a entrada
// (tests/pipeline/modelos-modos.test.ts), e o glb de cada entrada é obrigatório no pacote (electron/politica.cjs, recursosObrigatorios).

/** O glb de fábrica com o nó raiz `no` girado `graus` em torno de y (o eixo de giro). */
export interface GiroDoNo { readonly no: string; readonly graus: number }
/** O glb de fábrica com a malha do nó raiz `no` trocada pela do mesmo nó no glb `de` (acervo): a mesma peça em outra pose, num bey cujo glb não está
 *  no acervo (montado do dump). Só a primitiva-base do doador entra, com o material do de fábrica (a cor do bey); o decalque do doador fica de fora. */
export interface MalhaDoNo { readonly no: string; readonly de: string }
/** O caminho de um glb do acervo (a pose modelada no Blender), o giro de um nó ou a troca da malha de um nó do glb de fábrica. */
export type ModeloDeModo = string | GiroDoNo | MalhaDoNo;

/** claude---(modos-malhas) o Meteo: a roda gira contra a ring 180° (= 60° pela simetria de 120°), o mesmo giroDaRoda da física (data/beys/*meteo*) */
const METEO: GiroDoNo = { no: 'mw-meteo', graus: 180 };

/** id do bey → id do modo → glb no acervo (relativo a ele), o giro de um nó ou a troca da malha de um nó do glb de fábrica. */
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
  // o W105R2F (glb do dump, cor da Burning Claw) recebe a roda Fang em Counter do glb do 130W2D: o mesmo quadro do nó (x, z ±24 mm, y 0 a 9,78)
  'fang-leone-w105r2f': { counter: { no: 'mw-fang', de: 'modelagem/fang-leone-130w2d/fang-leone-130w2d-counter.glb' } },
  'diablo-nemesis-x-d': { ub: 'modelagem/diablo-stl/diablo-nemesis-x-d-ub.glb' },
  'meteo-l-drago-lw105lf': { assault: METEO },
  'meteo-l-drago-lw105lf-v2': { assault: METEO },
  'ultimate-meteo-l-drago-assault-85xf': { 'rapid-hit': METEO },
  'ultimate-meteo-l-drago-assault-85xf-bb123': { 'rapid-hit': METEO },
  'ultimate-meteo-l-drago-assault-85xf-supreme': { 'rapid-hit': METEO },
};

/** O nome (sem pasta e extensão) de cada glb de modo dos `beys` dados, `<bey>--<modo>`, na ordem da tabela. */
export const glbsDeModo = (beys: readonly string[]): string[] =>
  beys.flatMap((b) => Object.keys(MODELOS_DE_MODO[b] ?? {}).map((m) => `${b}--${m}`));
