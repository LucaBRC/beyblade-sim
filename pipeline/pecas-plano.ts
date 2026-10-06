// claude---(oficina-visual)
// O plano do glb de CADA peça de data/parts (public/modelos/pecas/<prefixo><id>.glb), sem Blender: de que bey a peça herda a cor, por
// qual caminho o glb sai e como o arquivo se chama. Genérico: peça nova de qualquer leva entra sozinha (lê data/parts e data/beys).
//   extrair: o bey nativo tem glb pronto (acervo/modelagem, pintado pelo dono) com a peça: o nó sai dele (pipeline/glb-extrair.ts).
//   blender: malha e texturas do dump (ou o STL, já preparado) montadas pelo Blender com a paleta do bey nativo (paleta.py);
//            sem bey nativo (peça solta) a cor vem da peça: `paleta_pecas.py` ou a chave de bey inexistente de uma leva.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beyNativo } from '../src/core/peca-nativa.ts';
import type { EncaixeDaPeca } from '../src/core/peca-nativa.ts';
import { FONTES } from './fontes.ts';
import type { Fonte } from './fontes.ts';
import { MODELOS_PRONTOS } from './modelos-prontos.ts';

const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..');

export const TIPOS: readonly { readonly encaixe: EncaixeDaPeca; readonly pasta: string; readonly prefixo: string; readonly categoria: string }[] = [
  { encaixe: 'face', pasta: 'faces', prefixo: 'fo-', categoria: 'face' },
  { encaixe: 'clearWheel', pasta: 'clear-wheels', prefixo: 'cw-', categoria: 'clearWheel' },
  { encaixe: 'metalWheel', pasta: 'metal-wheels', prefixo: 'mw-', categoria: 'roda' },
  { encaixe: 'track', pasta: 'tracks', prefixo: 'tr-', categoria: 'track' },
  { encaixe: 'tip', pasta: 'tips', prefixo: 'bo-', categoria: 'ponta' },
];

export interface PecaDoPlano {
  readonly encaixe: EncaixeDaPeca;
  readonly id: string;
  /** nome do arquivo sem extensão: prefixo da categoria + id da peça (único: face e clear wheel dividem ids) */
  readonly arquivo: string;
  readonly geometria: string;
  readonly categoria: string;
  readonly nativo: string | undefined;
  readonly via: 'extrair' | 'blender';
  readonly fonte: Fonte;
}

/** encaixe → id da peça → ids dos beys de fábrica que a usam (lê data/beys como o manifesto-bey.ts: texto). */
export function usuariosDasPecas(raiz = RAIZ): Map<string, string[]> {
  const mapa = new Map<string, string[]>();
  for (const f of readdirSync(join(raiz, 'data/beys')).filter((x) => x.endsWith('.ts'))) {
    const id = f.slice(0, -3), bloco = /pecas:\s*\{([^}]*)\}/.exec(readFileSync(join(raiz, 'data/beys', f), 'utf8'))?.[1] ?? '';
    for (const t of TIPOS) {
      const v = new RegExp(`${t.encaixe}:\\s*'([^']+)'`).exec(bloco)?.[1];
      if (v) mapa.set(`${t.encaixe}:${v}`, [...(mapa.get(`${t.encaixe}:${v}`) ?? []), id]);
    }
  }
  return mapa;
}

export function planoDasPecas(raiz = RAIZ, prontos: ReadonlySet<string> = new Set(Object.keys(MODELOS_PRONTOS))): PecaDoPlano[] {
  const usuarios = usuariosDasPecas(raiz), saida: PecaDoPlano[] = [];
  for (const t of TIPOS) {
    for (const f of readdirSync(join(raiz, 'data/parts', t.pasta)).filter((x) => x.endsWith('.ts')).sort()) {
      const texto = readFileSync(join(raiz, 'data/parts', t.pasta, f), 'utf8');
      const id = /\bid:\s*'([^']+)'/.exec(texto)?.[1], geometria = /geometria:\s*'([^']+)'/.exec(texto)?.[1];
      if (!id || !geometria) throw new Error(`data/parts/${t.pasta}/${f}: id ou geometria não reconhecidos`);
      const fonte = FONTES.find((x) => x.id === geometria);
      if (!fonte) throw new Error(`${t.prefixo}${id}: sem fonte '${geometria}' em pipeline/fontes.ts`);
      const nativo = beyNativo(t.encaixe, id, usuarios.get(`${t.encaixe}:${id}`) ?? []);
      saida.push(
        {
          encaixe: t.encaixe, id, arquivo: `${t.prefixo}${id}`, geometria, categoria: t.categoria, nativo,
          via: nativo !== undefined && prontos.has(nativo) ? 'extrair' : 'blender', fonte
        }
      );
    }
  }
  return saida;
}
