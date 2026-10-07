// claude---(modos-malhas)
// O glb de cada modo com malha própria (a roda em outra pose, `geometriaDaRoda`, ou girada no eixo, `giroDaRoda`): o `npm run pipeline:modelos`
// instala public/modelos/<bey>--<modo>.glb ao lado do de fábrica, pela mesma pilha (glbNaPilha: os nós raiz são as peças do manifesto).
// A visão só pede o arquivo quando o modo é escolhido (src/tools/visao/modelo-do-modo.ts); faltou, usa o de fábrica. Não entra nos
// obrigatórios do pacote (electron/politica.cjs). Os de modo só de ponta ou de sentido não têm glb: a ponta e o giro não mudam o desenho da roda.
// fang-leone-w105r2f fica sem: o glb dele sai do dump (não está em MODELOS_PRONTOS) e cai no de fábrica.
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from './fontes.ts';
import { glbNaPilha } from './modelos-prontos.ts';

/** id do bey → id do modo → glb no acervo (relativo a ele). */
export const MODELOS_DE_MODO: Readonly<Record<string, Readonly<Record<string, string>>>> = {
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
};

/** Instala os glb de modo do bey que estão no acervo; devolve os caminhos escritos (o que falta no acervo fica de fora, sem erro). */
export function instalarModos(bey: string, saida: string): string[] {
  const escritos: string[] = [];
  for (const [modo, rel] of Object.entries(MODELOS_DE_MODO[bey] ?? {})) {
    if (!existsSync(join(ACERVO, rel))) continue;
    const destino = join(saida, `${bey}--${modo}.glb`);
    writeFileSync(destino, glbNaPilha(bey, rel));
    escritos.push(destino);
  }
  return escritos;
}
