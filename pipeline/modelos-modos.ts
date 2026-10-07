// claude---(modos-malhas)
// O glb de cada modo com malha própria (a roda em outra pose, `geometriaDaRoda`, ou girada no eixo, `giroDaRoda`): o `npm run pipeline:modelos`
// instala public/modelos/<bey>--<modo>.glb ao lado do de fábrica, pela mesma pilha (glbNaPilha: os nós raiz são as peças do manifesto).
// A visão só pede o arquivo quando o modo é escolhido (src/tools/visao/modelo-do-modo.ts); faltou, usa o de fábrica.
// Os de modo só de ponta ou de sentido não têm glb: a ponta e o giro não mudam o desenho da roda.
// O glb de cada modo é obrigatório no pacote (electron/politica.cjs): o exe não sai com o modo caindo no de fábrica.
// Três formas de entrada: o caminho de um glb do acervo (a pose modelada no Blender); `{ no, graus }`, o glb de fábrica já instalado com o nó raiz
// `no` girado em y (o modo `giroDaRoda` que só gira a roda contra a ring: Meteo; serve também ao glb montado do dump, que não está no acervo);
// `{ no, de }`, o glb de fábrica instalado com a malha do nó `no` tirada do glb `de` do acervo (glb-transplante.ts: Fang Leone W105R2F Counter).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from './fontes.ts';
import { gravarGlb, lerGlb, raizes } from './glb.ts';
import { glbNaPilha } from './modelos-prontos.ts';
import { trocarMalha } from './glb-transplante.ts';
import { MODELOS_DE_MODO } from './modelos-modos-tabela.ts';
import type { GiroDoNo, ModeloDeModo } from './modelos-modos-tabela.ts';

// claude---(modos-malhas) a tabela e os tipos moram em modelos-modos-tabela.ts (sem dependência: o portão e o pacote leem a lista dos glb de modo)
export { MODELOS_DE_MODO } from './modelos-modos-tabela.ts';
export type { GiroDoNo, MalhaDoNo, ModeloDeModo } from './modelos-modos-tabela.ts';

/** O glb com o nó raiz `no` girado em y (quatérnio [0, sen θ/2, 0, cos θ/2]); erro se o nó faltar ou já tiver rotação. */
export function girarNo(glb: Buffer, { no, graus }: GiroDoNo): Buffer {
  const g = lerGlb(glb), n = raizes(g.json).get(no);
  if (!n) throw new Error(`glb sem o nó raiz '${no}'`);
  if (n.rotation) throw new Error(`o nó '${no}' já tem rotação`);
  const m = (graus * Math.PI) / 360;
  n.rotation = [0, Math.sin(m), 0, Math.cos(m)];
  return gravarGlb(g);
}

/** claude---(modos-malhas) o glb de um modo, pela forma da entrada */
function gerar(bey: string, m: ModeloDeModo, fabrica: string): Buffer {
  if (typeof m === 'string') return glbNaPilha(bey, m);
  if ('graus' in m) return girarNo(readFileSync(fabrica), m);
  return trocarMalha(readFileSync(fabrica), readFileSync(join(ACERVO, m.de)), m.no);
}

/** Instala os glb de modo do bey; devolve os caminhos escritos (o glb do acervo que falta, ou o de fábrica ainda não instalado, fica de fora, sem erro). */
export function instalarModos(bey: string, saida: string): string[] {
  const escritos: string[] = [];
  for (const [modo, m] of Object.entries(MODELOS_DE_MODO[bey] ?? {})) {
    const fabrica = join(saida, `${bey}.glb`);
    if (typeof m === 'string' ? !existsSync(join(ACERVO, m)) : !existsSync(fabrica)) continue;
    const destino = join(saida, `${bey}--${modo}.glb`);
    writeFileSync(destino, gerar(bey, m, fabrica));
    escritos.push(destino);
  }
  return escritos;
}
