// claude---(janela-j)
// O toggle `visao.janelaJ.nova` (regra do dono: função nova atrás de toggle desligado por padrão). 0 = a J e o F1 de hoje; 1 = a J nova
// (painel ao vivo com intenções, gráficos e aba Dev). É só de tela: não é parâmetro do catálogo (nada de física, nada no hash), então mora
// no localStorage do navegador, como o preset da batalha. `?janelaJ=1` (ou 0) na URL vale e fica guardado. Sem storage: desligado. Nada lança.
import { guardaDoNavegador } from '../../visao/preset-guardado.ts';
import type { Guarda } from '../../visao/preset-guardado.ts';

export const CHAVE_TOGGLE = 'visao.janelaJ.nova';
export const URL_JANELA_ANTIGA = '/src/tools/painel-arcade/';
export const URL_JANELA_NOVA = '/src/tools/painel-arcade/nova/';

const busca = (): string => (typeof location === 'undefined' ? '' : location.search);

/** O toggle de agora: a URL (`?janelaJ=1|0`) ganha e é guardada; senão o guardado; senão 0. */
export function janelaNovaLigada(g: Guarda | null = guardaDoNavegador(), consulta = busca()): boolean {
  const url = new URLSearchParams(consulta).get('janelaJ');
  if (url === '1' || url === '0') { gravarJanelaNova(g, url === '1'); return url === '1'; }
  try { return g?.getItem(CHAVE_TOGGLE) === '1'; } catch { return false; }
}

export function gravarJanelaNova(g: Guarda | null, ligada: boolean): void {
  try { g?.setItem(CHAVE_TOGGLE, ligada ? '1' : '0'); } catch { /* sem onde guardar: vale só nesta aba */ }
}

/** O endereço que a tecla J da batalha abre (a batalha chama a cada J: o toggle vale na hora). */
export const urlDaJanela = (g: Guarda | null = guardaDoNavegador()): string => (janelaNovaLigada(g, '') ? URL_JANELA_NOVA : URL_JANELA_ANTIGA);

/** Liga ou desliga (a linha do Em teste e o menu "Voltar à J de hoje"): guarda e leva a janela ao endereço certo. */
export function trocarJanela(g: Guarda | null, liga: boolean, ir: (url: string) => void): void {
  gravarJanelaNova(g, liga);
  ir(liga ? URL_JANELA_NOVA : URL_JANELA_ANTIGA);
}
