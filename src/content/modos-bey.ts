// claude---(sistema-4d)
// Os modos de um bey (4D: frame invertido, ponta escolhida; dual-spin: o lado), escolhidos antes do lançamento.
// O mundo recebe a spec já compilada no modo (compilarBey(id, dados, modo)): nada muda dentro do passo, e o replay
// guarda o modo (Replay.modos). Funções puras para a visão (tecla K) e para a janela arcade.
import type { Dados } from './carregar.ts';
import type { Bey, ModoBey } from './tipos.ts';

export interface ModoListado { readonly id: string; readonly nome: string; readonly descricao?: string } // claude---(modos-ui)

/** O modo pedido, ou o primeiro (o padrão); null se o bey não tem modos. Modo que não existe é erro. */
export function modoDoBey(bey: Bey, modo?: string): ModoBey | null {
  const modos = bey.modos ?? [];
  if (modo === undefined) return modos[0] ?? null;
  const m = modos.find((x) => x.id === modo);
  if (!m) {
    const tem = modos.length > 0 ? `os modos são ${modos.map((x) => x.id).join(', ')}` : 'ele não tem modos';
    throw new Error(`bey '${bey.id}': modo '${modo}' não existe (${tem})`);
  }
  return m;
}

/** Os modos do bey (vazio se não tem, ou se o bey não existe). */
export function modosDoBey(dados: Pick<Dados, 'beys'>, id: string): ModoListado[] {
  return (dados.beys.get(id)?.modos ?? []).map((m) => ({ id: m.id, nome: m.nome, ...(m.descricao === undefined ? {} : { descricao: m.descricao }) }));
}

/** O modo seguinte ao `atual` (o padrão quando ausente), dando a volta; undefined se o bey não tem modos. */
export function proximoModo(dados: Pick<Dados, 'beys'>, id: string, atual?: string): string | undefined {
  const modos = modosDoBey(dados, id);
  if (modos.length === 0) return undefined;
  const i = atual === undefined ? 0 : modos.findIndex((m) => m.id === atual);
  return modos[(i + 1) % modos.length]!.id;
}

/** O nome do modo (o padrão quando ausente) para o HUD; '' se o bey não tem modos. */
export function nomeDoModo(dados: Pick<Dados, 'beys'>, id: string, modo?: string): string {
  const bey = dados.beys.get(id);
  return bey ? (modoDoBey(bey, modo)?.nome ?? '') : '';
}

/** claude---(modos-ui) A descrição do modo (o padrão quando ausente); '' se o bey não existe, não tem modos ou o modo não tem texto. */
export function descricaoDoModo(dados: Pick<Dados, 'beys'>, id: string, modo?: string): string {
  const bey = dados.beys.get(id);
  return bey ? (modoDoBey(bey, modo)?.descricao ?? '') : '';
}

/** Todos os modos a compilar de um bey (o catálogo vê as chaves de cada um): os ids, ou [undefined] sem modos. */
export const modosParaCompilar = (bey: Bey): (string | undefined)[] => (bey.modos?.length ? bey.modos.map((m) => m.id) : [undefined]);
