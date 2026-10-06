// claude---(selecao-atributos)
// ATK, DEF e STA de um bey na seleção: o mesmo número que a batalha usa (atributosEfetivos: as peças no modo escolhido
// + o ajuste do dono), com a barra na escala piso–teto de data/arcade.ts (grupo `atributos`). Puro: só string, sem DOM.
import type { Dados } from '../../../content/carregar.ts';
import { compilarParamsAtributos } from '../../../content/atributos-arcade.ts';
import { atributosEfetivos } from '../../../content/atributos-rodada.ts';
import type { AjusteAtributos } from '../../../content/ajuste-atributos.ts';
import { num } from './ficha.ts';
import { passoDe } from './ajuste.ts'; // claude---(j-ajustes)

export interface LinhaAtributo {
  readonly chave: 'atk' | 'def' | 'sta';
  readonly rotulo: 'ATK' | 'DEF' | 'STA';
  readonly valor: number;
  /** com 2 casas e vírgula (1,60 na escala 0–2; 5,82 na nota 0–10) */
  readonly texto: string;
  /** 0–1 na escala piso–teto (o ajuste do dono pode passar do teto: a barra enche e o número diz o resto) */
  readonly fracao: number;
  /** claude---(painel-j) o dono mexeu neste atributo deste bey (ajuste.ts): o número fica marcado e o "padrão" aparece */
  readonly personalizado: boolean;
  /** claude---(painel-j) no piso ou no teto do ajuste (limiteMin/limiteMax): o − ou o + trava */
  readonly noMin: boolean;
  readonly noMax: boolean;
}

export interface AtributosDaFicha {
  readonly linhas: readonly [LinhaAtributo, LinhaAtributo, LinhaAtributo];
  readonly piso: number;
  readonly teto: number;
  /** claude---(j-ajustes) quanto o − / + anda (0,05 na escala 0–2, 0,25 na nota 0–10) */
  readonly passo: number;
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
    personalizado: ajuste?.[id]?.[chave] !== undefined, noMin: a[chave] <= k.limiteMin + 1e-9, noMax: a[chave] >= k.limiteMax - 1e-9, // claude---(painel-j)
  });
  return { linhas: [linha(ROTULOS[0]), linha(ROTULOS[1]), linha(ROTULOS[2])], piso: k.piso, teto: k.teto, passo: passoDe(k) }; // claude---(j-ajustes)
}

/** Chave de redesenho: muda quando qualquer número muda (modo ou ajuste). */
// claude---(painel-j) a marca e os limites também redesenham
export const chaveAtributos = (a: AtributosDaFicha | null): string => (
  a ? a.linhas.map((l) => l.texto + (l.personalizado ? '*' : '') + (l.noMin ? '<' : '') + (l.noMax ? '>' : '')).join('/') : '-'
);

/** claude---(painel-j) os botões do ajuste do dono (− + e "padrão" só quando personalizado); o clique é lido em lado.ts por data-atr/data-acao. */
const controles = (l: LinhaAtributo, passo: number): string => // claude---(j-ajustes) o passo no título
  `<div class="ajuste"><button type="button" data-atr="${l.chave}" data-acao="menos" title="${l.rotulo} −${num(passo, 2)}"${
    l.noMin ? ' disabled' : ''
  }>−</button>`
  + `<button type="button" data-atr="${l.chave}" data-acao="mais" title="${l.rotulo} +${num(passo, 2)}"${l.noMax ? ' disabled' : ''}>+</button>`
  + (
    l.personalizado ? `<button type="button" class="padrao" data-atr="${l.chave}" data-acao="padrao" title="voltar ao valor das peças">padrão</button>` : ''
  ) + '</div>';

/** Uma barra: rótulo, trilho com o preenchimento na cor do atributo e o número; `editavel` (a seleção, não a comparação) põe − + padrão. */
export const barraAtributo = (l: LinhaAtributo, editavel = false, passo = 0.05): string =>
  `<div class="atr ${l.chave}${
    l.personalizado ? ' custom' : ''
  }"><span>${l.rotulo}</span><div class="trilho"><i style="width:${(100 * l.fracao).toFixed(1)}%"></i></div><b>${l.texto}</b>${
    editavel ? controles(l, passo) : ''
  }</div>`;

/** O bloco do painel do lado: as três barras. Vazio sem atributos. */
export const htmlAtributos = (a: AtributosDaFicha | null, editavel = false): string =>
  (a ? `<div class="atributos">${a.linhas.map((l) => barraAtributo(l, editavel, a.passo)).join('')}</div>` : '');

/** claude---(j-ajustes) a escala da barra em texto: "0 a 10" na nota, "0,60 a 1,60" na escala velha */
export const escalaTexto = (a: AtributosDaFicha): string => {
  const c = Number.isInteger(a.piso) && Number.isInteger(a.teto) ? 0 : 2; return `${num(a.piso, c)} a ${num(a.teto, c)}`;
};
