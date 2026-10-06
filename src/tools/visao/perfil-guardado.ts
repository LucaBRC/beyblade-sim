// claude---(configs-livres)
// O que o dono salvou em cada perfil (= preset da tecla B: Arcade, Realista, Realista custom, Física pura): um mapa chave → valor em SI, no
// localStorage (no app, o Electron o guarda em D:\beyblade\app\dados, a mesma pasta do ajustes-salvos.json). Um perfil não vê o do outro.
// O Realista custom segue na chave antiga (`custom-guardado.ts`), para não perder o que já estava salvo. Nada aqui lança.
import type { PresetBatalha } from '../painel-arcade/protocolo.ts';
import { CHAVE_CUSTOM } from './custom-guardado.ts';
import type { Guarda } from './preset-guardado.ts';

export const chaveDoPerfil = (p: PresetBatalha): string => (p === 'realista-custom' ? CHAVE_CUSTOM : `beyblade.perfil.${p}`);

/** O que está guardado no perfil `p`: só chave de texto comum com número finito. Sem localStorage ou JSON estranho: vazio. */
export function lerPerfil(g: Guarda | null, p: PresetBatalha): Record<string, number> {
  const saida: Record<string, number> = {};
  try {
    const bruto: unknown = JSON.parse(g?.getItem(chaveDoPerfil(p)) ?? '{}');
    if (typeof bruto !== 'object' || bruto === null || Array.isArray(bruto)) return {};
    for (const [k, v] of Object.entries(bruto)) if (k !== '__proto__' && typeof v === 'number' && Number.isFinite(v)) saida[k] = v;
  } catch { return {}; }
  return saida;
}

/** Grava o perfil `p` (troca o que havia); `false` se o navegador não deixou. */
export function gravarPerfil(g: Guarda | null, p: PresetBatalha, mapa: Readonly<Record<string, number>>): boolean {
  try { if (!g) return false; g.setItem(chaveDoPerfil(p), JSON.stringify(mapa)); return true; } catch { return false; }
}

/** Padrão: apaga o que o perfil guardava (grava vazio). */
export const apagarPerfil = (g: Guarda | null, p: PresetBatalha): boolean => gravarPerfil(g, p, {});

const plural = (n: number): string => `${n} ${n === 1 ? 'valor' : 'valores'}`;
export const textoSalvouPerfil = (rotulo: string, n: number, ok: boolean): string => (ok
  ? `Salvo no perfil ${rotulo} (${plural(n)}, no navegador/app): ao voltar a este perfil (tecla B) eles voltam; o Salvar do disco/app não mudou`
  : `não salvou no perfil ${rotulo}: o navegador não deixou gravar (localStorage); os valores valem só nesta aba`);
export const textoPadraoPerfil = (rotulo: string, ok: boolean): string => (ok
  ? `Perfil ${rotulo} voltou ao padrão: o que estava salvo nele foi apagado e os valores são os de fábrica (o Salvar do disco/app não mudou)`
  : `Perfil ${rotulo}: os valores voltaram ao padrão, mas não deu para apagar o salvo (localStorage)`);
