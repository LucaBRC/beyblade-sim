// claude---(modelos-glb)
// Manifesto de um bey para o Blender: as 5 peças (do fundo para o topo), com o caminho da malha e o deslocamento
// em y (m) que as põe na pilha da física. claude---(pilha-assento) A pilha é a mesma função de src/content/compilar-bey.ts
// (src/core/pilha-do-bey.ts, com o perfil por célula de pipeline/perfil.ts); tests/pipeline/modelos-glb.test.ts confere.
// A origem de cada peça é a do dump (eixo de giro); só a ponta RF, do STL, é recentrada (como em fontes.ts).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Fonte } from './fontes.ts';
import { ACERVO, FONTES, carregarTriangulos, deslocamentoYMm } from './fontes.ts'; // claude---(beys-lote-b) deslocamentoYMm
import { limites } from './malha.ts';
import { perfilDaMalha } from './perfil.ts'; // claude---(pilha-assento)
import { decodificarPerfil } from '../src/core/assento.ts'; // claude---(pilha-assento)
import { pilhaPorAssento } from '../src/core/pilha-do-bey.ts'; // claude---(pilha-assento)
import type { EntradaDaPilha } from '../src/core/pilha-do-bey.ts'; // claude---(pilha-assento)

const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..');

export type Categoria = 'ponta' | 'track' | 'roda' | 'clearWheel' | 'face';

export interface PecaDoManifesto {
  readonly id: string;
  readonly categoria: Categoria;
  /** caminho absoluto do OBJ ou do STL */
  readonly arquivo: string;
  /** o STL imprimível precisa de recentrar (x e z pelo centro da caixa, base em y = 0) */
  readonly recentrar: boolean;
  readonly malhaBorracha?: string;
  /** claude---(modelos-novos) escala em torno do eixo de giro (h: x e z; v: y), para a fonte com `preparar` por escala (o F:D, malha do X:D) */
  readonly escala?: { readonly h: number; readonly v: number };
  /**
   * deslocamento em y que leva a peça do quadro dela ao quadro do bey (y = 0 no fundo da ponta), m. claude---(beys-lote-b)
   * "quadro dela" = o do arquivo cru (com recentrar, se marcado): para fonte com baseNoZero, soma a translação.
   */
  readonly dyM: number;
}

export interface ManifestoDoBey { readonly bey: string; readonly pecas: readonly PecaDoManifesto[] }


const PASTA_BEYS = join(RAIZ, 'data/beys');

export function idsDosBeys(): string[] {
  return readdirSync(PASTA_BEYS).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3));
}

/**
 * O ponto do `alturaDaRoda` (m), ou de outro campo de medida em mm do bey (claude---(integra-stl) `campo`); null se o campo opcional falta. Faixa sem
 * calibração vale o meio, como em `resolver`.
 */
function medidaDoBey(texto: string, id: string, campo = 'alturaDaRoda', opcional = false): number | null {
  const m = new RegExp(campo + String.raw`:\s*(mm|faixaMm)\(\s*(-?[\d.]+)(?:\s*,\s*(-?[\d.]+))?`).exec(texto);
  if (!m && opcional) return null;
  if (!m) throw new Error(`${id}: ${campo} não reconhecida em data/beys/${id}.ts`);
  const a = Number(m[2]);
  const mm = m[1] === 'mm' ? a : (a + Number(m[3])) / 2;
  const calibrado = readdirSync(join(RAIZ, 'data/tuning')).some((f) => readFileSync(join(RAIZ, 'data/tuning', f), 'utf8').includes(`${id}.${campo}`));
  if (calibrado) throw new Error(`${id}: há calibração de ${campo} em data/tuning; este manifesto só sabe o meio da faixa`);
  return mm / 1000;
}

/**
 * claude---(modelos-novos) Fonte de OBJ com `preparar` (o F:D: a malha do X:D escalada só na física) vira a escala que o
 * Blender aplica à malha crua, para o glb ter o tamanho da física (27,78 mm, não os 37,8 do X:D). A escala sai da razão
 * das caixas (preparada ÷ crua), a mesma em x e z (`escalarPara`); o y vai em `v`. Sem `preparar`, nada.
 */
export function escalaDaPeca(f: Fonte): { escala?: { h: number; v: number } } { // claude---(oficina-visual) exportada: o gerador de peças soltas usa
  if (!f.preparar || f.origem.endsWith('.stl')) return {};
  const a = limites(carregarTriangulos(f)), b = limites(carregarTriangulos({ id: f.id, origem: f.origem }));
  return { escala: { h: (a.max[0] - a.min[0]) / (b.max[0] - b.min[0]), v: (a.max[1] - a.min[1]) / (b.max[1] - b.min[1]) } };
}

export function manifestoDoBey(id: string): ManifestoDoBey {
  const texto = readFileSync(join(PASTA_BEYS, `${id}.ts`), 'utf8');
  const bloco = /pecas:\s*\{([^}]*)\}/.exec(texto)?.[1];
  if (!bloco) throw new Error(`${id}: 'pecas' não reconhecido em data/beys/${id}.ts`);
  const peca = (campo: string): string => {
    const v = new RegExp(`${campo}:\\s*'([^']+)'`).exec(bloco)?.[1];
    if (!v) throw new Error(`${id}: peça '${campo}' ausente`);
    return v;
  };
  // o id do dado vira o id da geometria (fontes.ts): fo-/cw-/mw-/tr-/bo- + id da peça
  // claude---(sistema-4d) bey de fundo 4D (sem track): 4 peças, a ponta é o fundo inteiro
  const temTrack = /track:\s*'/.test(bloco);
  const ids: Partial<Record<Categoria, string>> = {
    ponta: `bo-${peca('tip')}`, ...(temTrack ? { track: `tr-${peca('track')}` } : {}), roda: `mw-${peca('metalWheel')}`,
    clearWheel: `cw-${peca('clearWheel')}`, face: `fo-${peca('face')}`,
  };
  const categorias = Object.keys(ids) as Categoria[];
  const fontes = categorias.map((c) => {
    const f = FONTES.find((x) => x.id === ids[c]);
    if (!f) throw new Error(`${id}: sem fonte para '${ids[c]}' em pipeline/fontes.ts`);
    return f;
  });
  // claude---(pilha-assento) cada peça entra com o yMin e o perfil por célula da malha (mm), como no content
  const entrada = {} as Record<Categoria, EntradaDaPilha>;
  categorias.forEach((c, i) => {
    const tri = carregarTriangulos(fontes[i]!);
    entrada[c] = { yMinMm: limites(tri).min[1], mapa: decodificarPerfil(perfilDaMalha(tri)) };
  });
  const sob = medidaDoBey(texto, id, 'clearWheelSobARoda', true); // claude---(integra-stl) core de roda 4D sob o frame
  const sobTrack = medidaDoBey(texto, id, 'trackSobARoda', true), sobFace = medidaDoBey(texto, id, 'faceSobARoda', true); // claude---(integra-assets)
  const mm = pilhaPorAssento(medidaDoBey(texto, id)! * 1000, entrada, undefined, sob === null ? undefined : sob * 1000, {
    ...(sobTrack === null ? {} : { track: sobTrack * 1000 }), ...(sobFace === null ? {} : { face: sobFace * 1000 }),
  });
  return {
    bey: id,
    pecas: categorias.map((c, i) => ({
      // claude---(modelos-novos) OBJ com preparar é escala
      id: ids[c]!, categoria: c, arquivo: join(ACERVO, fontes[i]!.origem), recentrar: fontes[i]!.preparar !== undefined && fontes[i]!.origem.endsWith('.stl'),
      ...escalaDaPeca(fontes[i]!),
      ...(fontes[i]!.malhaBorracha !== undefined ? { malhaBorracha: fontes[i]!.malhaBorracha } : {}),
      // claude---(pilha-assento) claude---(beys-lote-b) o Blender abre o OBJ cru: a translação do baseNoZero vai junto no dyM
      dyM: ((mm[c] as number) + deslocamentoYMm(fontes[i]!)) / 1000, // claude---(sistema-4d) sem track, não há mm.track nem a categoria
    })),
  };
}
