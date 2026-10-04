// claude---(oficina-tela)
// Combo da Oficina no jogo: vira mais um bey de `dados.beys` (o Map é o mesmo nas cópias rasas do painel F1 e do contexto da
// rodada, então compilarBey, os atributos e a ficha da seleção o acham pelo id) e entra no FIM de `ids` (os índices dos beys de
// fábrica não mudam). Só com o toggle ligado: desligado, nada é registrado e a seleção não vê combo nenhum.
import type { Dados } from '../../../content/carregar.ts';
import { montarCombo } from '../../../content/oficina-combo.ts';
import type { PecasDoCombo } from '../../../content/oficina-encaixe.ts';

export const PREFIXO_COMBO = 'combo-';
/** o combo da bancada que ainda não foi salvo (o Batalhar o leva assim) */
export const ID_RASCUNHO = 'combo-oficina';
export const ehCombo = (id: string): boolean => id.startsWith(PREFIXO_COMBO);

export interface ComboDoJogo { readonly id: string; readonly nome: string; readonly pecas: PecasDoCombo }

/** Registra (ou troca as peças de) um combo. Devolve o erro se ele não monta (peça que sumiu de data/, encaixe proibido): o combo fica de fora. */
export function registrarCombo(dados: Dados, ids: string[], c: ComboDoJogo): string | null {
  if (!ehCombo(c.id)) return `id '${c.id}' sem o prefixo ${PREFIXO_COMBO}`;
  const r = montarCombo(dados, c.pecas, { id: c.id, nome: c.nome }); // sempre com o id do combo: nunca escreve por cima de um bey de fábrica
  if (!r.ok) return r.erros.join('; ');
  dados.beys.set(c.id, r.bey);
  if (!ids.includes(c.id)) ids.push(c.id);
  return null;
}

/** Tira um combo (apagado ou renomeado). Bey de fábrica nunca sai. */
export function retirarCombo(dados: Dados, ids: string[], id: string): void {
  if (!ehCombo(id)) return;
  dados.beys.delete(id);
  const i = ids.indexOf(id);
  if (i >= 0) ids.splice(i, 1);
}

/** Os ids que a seleção mostra: com a Oficina desligada, só os de fábrica (a seleção de antes). */
export const idsDaSelecao = (ids: readonly string[], ligada: boolean): string[] => (ligada ? [...ids] : ids.filter((id) => !ehCombo(id)));

/** O combo salvo com estas peças (o Batalhar usa o id dele), ou undefined. */
export function comboComPecas<T extends ComboDoJogo>(combos: readonly T[], p: PecasDoCombo): T | undefined {
  return combos.find((c) => c.pecas.face === p.face && c.pecas.clearWheel === p.clearWheel && c.pecas.metalWheel === p.metalWheel
    && c.pecas.track === p.track && c.pecas.tip === p.tip);
}
