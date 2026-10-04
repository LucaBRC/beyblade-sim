// claude---(selecao-atributos)
// ATK, DEF e STA de um bey na seleção: o mesmo número que a batalha usa (atributosEfetivos: as peças no modo escolhido
// + o ajuste do dono), com a barra na escala piso–teto de data/arcade.ts (grupo `atributos`). Puro: só string, sem DOM.
import type { Dados } from '../../../content/carregar.ts';
import { compilarParamsAtributos } from '../../../content/atributos-arcade.ts';
import { atributosEfetivos } from '../../../content/atributos-rodada.ts';
import type { AjusteAtributos } from '../../../content/ajuste-atributos.ts';
import { num } from './ficha.ts';

export interface LinhaAtributo {
  readonly chave: 'atk' | 'def' | 'sta';
  readonly rotulo: 'ATK' | 'DEF' | 'STA';
  readonly valor: number;
  /** com 2 casas e vírgula (1,60) */
  readonly texto: string;
  /** 0–1 na escala piso–teto (o ajuste do dono pode passar do teto: a barra enche e o número diz o resto) */
  readonly fracao: number;
}

export interface AtributosDaFicha {
  readonly linhas: readonly [LinhaAtributo, LinhaAtributo, LinhaAtributo];
  readonly piso: number;
  readonly teto: number;
}

const ROTULOS = [['atk', 'ATK'], ['def', 'DEF'], ['sta', 'STA']] as const;

/** Os atributos de `id` no `modo` com o `ajuste`; null sem o grupo `atributos` em data/arcade.ts (aí não se desenha nada). */
export function atributosDaFicha(dados: Dados, id: string, modo?: string, ajuste?: AjusteAtributos): AtributosDaFicha | null {
  const k = compilarParamsAtributos(dados);
  if (!k) return null;
  const a = atributosEfetivos(dados, id, modo, ajuste);
  const linha = ([chave, rotulo]: (typeof ROTULOS)[number]): LinhaAtributo => ({
    chave, rotulo, valor: a[chave], texto: num(a[chave], 2),
    fracao: Math.min(1, Math.max(0, (a[chave] - k.piso) / (k.teto - k.piso))),
  });
  return { linhas: [linha(ROTULOS[0]), linha(ROTULOS[1]), linha(ROTULOS[2])], piso: k.piso, teto: k.teto };
}

/** Chave de redesenho: muda quando qualquer número muda (modo ou ajuste). */
export const chaveAtributos = (a: AtributosDaFicha | null): string => (a ? a.linhas.map((l) => l.texto).join('/') : '-');

/** Uma barra: rótulo, trilho com o preenchimento na cor do atributo e o número. */
export const barraAtributo = (l: LinhaAtributo): string =>
  `<div class="atr ${l.chave}"><span>${l.rotulo}</span><div class="trilho"><i style="width:${(100 * l.fracao).toFixed(1)}%"></i></div><b>${l.texto}</b></div>`;

/** O bloco do painel do lado: as três barras. Vazio sem atributos. */
export const htmlAtributos = (a: AtributosDaFicha | null): string =>
  (a ? `<div class="atributos">${a.linhas.map(barraAtributo).join('')}</div>` : '');
