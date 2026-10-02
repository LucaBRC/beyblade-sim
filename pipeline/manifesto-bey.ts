// claude---(modelos-glb)
// Manifesto de um bey para o Blender: as 5 peças (do fundo para o topo), com o caminho da malha e o deslocamento
// em y (m) que as põe na pilha da física. A pilha repete a de src/content/compilar-bey.ts (o pipeline não pode importar
// o content); tests/pipeline/modelos-glb.test.ts confere as duas contra o content.
// A origem de cada peça é a do dump (eixo de giro); só a ponta RF, do STL, é recentrada (como em fontes.ts).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACERVO, FONTES, carregarTriangulos } from './fontes.ts';
import { limites } from './malha.ts';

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
  /** deslocamento em y que leva a peça do quadro dela ao quadro do bey (y = 0 no fundo da ponta), m */
  readonly dyM: number;
}

export interface ManifestoDoBey { readonly bey: string; readonly pecas: readonly PecaDoManifesto[] }

interface Extensao { yMin: number; yMax: number }

/** Mesma conta de compilar-bey.ts: ponta no fundo, track sob a roda, roda na altura hR, clear wheel e face em cima. */
export function empilhar(hR: number, e: Record<Categoria, Extensao>): Record<Categoria, number> {
  const mwTopo = hR + (e.roda.yMax - e.roda.yMin);
  const cwTopo = mwTopo + (e.clearWheel.yMax - e.clearWheel.yMin) / 2;
  return {
    ponta: -e.ponta.yMin,
    track: hR - e.track.yMax,
    roda: hR - e.roda.yMin,
    clearWheel: mwTopo - (e.clearWheel.yMin + e.clearWheel.yMax) / 2,
    face: cwTopo - e.face.yMax,
  };
}

const PASTA_BEYS = join(RAIZ, 'data/beys');

export function idsDosBeys(): string[] {
  return readdirSync(PASTA_BEYS).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3));
}

/** O ponto do `alturaDaRoda` (mm). Faixa sem calibração vale o meio, como em `resolver`. */
function alturaDaRoda(texto: string, id: string): number {
  const m = /alturaDaRoda:\s*(mm|faixaMm)\(\s*([\d.]+)(?:\s*,\s*([\d.]+))?/.exec(texto);
  if (!m) throw new Error(`${id}: alturaDaRoda não reconhecida em data/beys/${id}.ts`);
  const a = Number(m[2]);
  const mm = m[1] === 'mm' ? a : (a + Number(m[3])) / 2;
  const calibrado = readdirSync(join(RAIZ, 'data/tuning')).some((f) => readFileSync(join(RAIZ, 'data/tuning', f), 'utf8').includes(`${id}.alturaDaRoda`));
  if (calibrado) throw new Error(`${id}: há calibração de alturaDaRoda em data/tuning; este manifesto só sabe o meio da faixa`);
  return mm / 1000;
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
  const ids: Record<Categoria, string> = {
    ponta: `bo-${peca('tip')}`, track: `tr-${peca('track')}`, roda: `mw-${peca('metalWheel')}`,
    clearWheel: `cw-${peca('clearWheel')}`, face: `fo-${peca('face')}`,
  };
  const categorias = Object.keys(ids) as Categoria[];
  const fontes = categorias.map((c) => {
    const f = FONTES.find((x) => x.id === ids[c]);
    if (!f) throw new Error(`${id}: sem fonte para '${ids[c]}' em pipeline/fontes.ts`);
    return f;
  });
  const extensao = {} as Record<Categoria, Extensao>;
  categorias.forEach((c, i) => {
    const l = limites(carregarTriangulos(fontes[i]!));
    extensao[c] = { yMin: l.min[1] / 1000, yMax: l.max[1] / 1000 };
  });
  const dy = empilhar(alturaDaRoda(texto, id), extensao);
  return {
    bey: id,
    pecas: categorias.map((c, i) => ({
      id: ids[c], categoria: c, arquivo: join(ACERVO, fontes[i]!.origem), recentrar: fontes[i]!.preparar !== undefined,
      ...(fontes[i]!.malhaBorracha !== undefined ? { malhaBorracha: fontes[i]!.malhaBorracha } : {}),
      dyM: dy[c],
    })),
  };
}
