// claude---(realista-custom)
// O que o dono salvou no preset "Realista custom": um mapa chave → valor em SI (só as chaves mexidas), no localStorage
// (no app, o Electron o guarda em D:\beyblade\app\dados). Só o Realista custom lê; o Arcade, o Realista e o padrão do jogo não.
// Nada aqui lança: sem localStorage, JSON estranho ou chave que não existe mais = vazio (o Realista puro).
import type { Guarda } from './preset-guardado.ts';

export const CHAVE_CUSTOM = 'beyblade.preset-realista-custom';
export type Faixas = ReadonlyMap<string, { readonly minSi: number; readonly maxSi: number }>;

/** O que está guardado, só as chaves que ainda são botões, presas na faixa (valor fora dela lançaria no compilarArcade). */
export function lerCustom(g: Guarda | null, faixas: Faixas): Record<string, number> {
  const saida: Record<string, number> = {};
  try {
    const bruto: unknown = JSON.parse(g?.getItem(CHAVE_CUSTOM) ?? '{}');
    if (typeof bruto !== 'object' || bruto === null || Array.isArray(bruto)) return {};
    for (const [k, v] of Object.entries(bruto)) {
      const f = faixas.get(k);
      if (f && typeof v === 'number' && Number.isFinite(v)) saida[k] = Math.min(f.maxSi, Math.max(f.minSi, v));
    }
  } catch { return {}; }
  return saida;
}

function gravar(g: Guarda | null, sobre: Readonly<Record<string, number>>): boolean {
  try { if (!g) return false; g.setItem(CHAVE_CUSTOM, JSON.stringify(sobre)); return true; } catch { return false; }
}

/** O Salvar da J com o Realista custom ativo: guarda os sliders mexidos e devolve o texto que diz onde gravou. */
export function salvarCustom(g: Guarda | null, sobre: Readonly<Record<string, number>>): string {
  const n = Object.keys(sobre).length;
  return gravar(g, sobre)
    ? `salvo só no Realista custom (${n} ${
      n === 1 ? 'valor' : 'valores'
    }, no armazenamento do navegador/app); o Arcade, o Realista e o padrão do jogo não mudaram`
    : 'não salvou: o navegador não deixou gravar (localStorage); os valores valem só nesta aba';
}

/** Restaurar padrão: apaga o salvo (grava vazio) e devolve se deu certo. */
export const apagarCustom = (g: Guarda | null): boolean => gravar(g, {});
