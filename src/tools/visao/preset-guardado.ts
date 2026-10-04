// claude---(preset-realista)
// O preset da batalha lembrado entre aberturas (localStorage do navegador). Só a batalha grava; a janela J não toca.
// Sem localStorage (Node, aba privada, bloqueado) ou com valor estranho: Arcade. Nada aqui lança.
import { ehPreset } from '../painel-arcade/protocolo.ts';
import type { PresetBatalha } from '../painel-arcade/protocolo.ts';

export const CHAVE_PRESET = 'beyblade.preset-batalha';

/** O pedaço do Storage que a batalha usa (o teste passa um de mentira). */
export interface Guarda { getItem(chave: string): string | null; setItem(chave: string, valor: string): void }

/** O localStorage, ou null se não há (Node) ou se o acesso lança. */
export function guardaDoNavegador(): Guarda | null {
  try { return typeof window === 'undefined' ? null : window.localStorage; } catch { return null; }
}

export function lerPreset(g: Guarda | null): PresetBatalha {
  try { const v = g?.getItem(CHAVE_PRESET); return ehPreset(v) ? v : 'arcade'; } catch { return 'arcade'; }
}

export function gravarPreset(g: Guarda | null, p: PresetBatalha): void {
  try { g?.setItem(CHAVE_PRESET, p); } catch { /* sem onde guardar: vale só nesta aba */ }
}
