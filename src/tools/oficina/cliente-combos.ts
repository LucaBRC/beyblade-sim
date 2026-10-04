// claude---(oficina-tela)
// O lado navegador dos combos salvos: as rotas /__oficina/* existem no app (electron/protocolo.cjs) e no `vite serve`
// (plugin-combos.ts), as duas sobre electron/combos.cjs e o mesmo arquivo. Sem rota (build estático): lista vazia.
import type { PecasDoCombo } from '../../content/oficina-encaixe.ts';

export interface ComboSalvo { readonly id: string; readonly nome: string; readonly pecas: PecasDoCombo; readonly criadoEm: string }
export type Resposta = { ok: true; combo?: ComboSalvo } | { ok: false; erro: string };

async function postar(rota: string, corpo: object): Promise<Resposta> {
  try {
    const r = await fetch(`/__oficina/combos/${rota}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
    return (await r.json()) as Resposta;
  } catch (e) {
    return { ok: false, erro: `sem rota de combos (${e instanceof Error ? e.message : String(e)}): só no app ou no vite serve` };
  }
}

/** Os combos do arquivo; sem rota ou erro: vazio (com aviso no console). */
export async function listarCombos(): Promise<ComboSalvo[]> {
  try {
    const r = await fetch('/__oficina/combos');
    const j = (await r.json()) as { ok: boolean; combos?: ComboSalvo[]; aviso?: string };
    if (j.aviso) console.warn(j.aviso);
    return j.ok && Array.isArray(j.combos) ? j.combos : [];
  } catch {
    return [];
  }
}

export const salvarCombo = (nome: string, pecas: PecasDoCombo): Promise<Resposta> => postar('salvar', { nome, pecas });
export const renomearCombo = (id: string, nome: string): Promise<Resposta> => postar('renomear', { id, nome });
export const apagarCombo = (id: string): Promise<Resposta> => postar('apagar', { id });
