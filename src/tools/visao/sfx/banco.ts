// claude---(sfx-bonitos)
// O banco de sons "CC0" na hora de tocar (opção `arcade.som.banco`, desligada: 0 = os sons de hoje). O manifesto (pipeline/sfx-banco.ts) traz as
// chaves `cc0_*`: o mesmo nome lógico do conjunto padrão com o prefixo, com 2 ou 3 variações nos sons que o padrão tem em um arquivo só, mais a parede e
// a UI. Com a opção ligada, cada disparo do mapa.ts (o mesmo roteamento por força, rodízio e cooldown) troca para a chave `cc0_`; desligada, nada passa
// por aqui. Puro. O zumbido do giro, o raspão e a música de vitória o dono cortou (03-10-2026): o banco não os tem e nenhuma regra abaixo os chama.

import type { Origem } from './extras-3ds.ts';
import { PREFIXO_3DS, comFallback, uiDaTecla } from './extras-3ds.ts';
import type { Disparo } from './mapa.ts';

export const PREFIXO_BANCO = 'cc0_';

/** quantas variações o banco tem de cada som que o padrão tem em um arquivo só (o choque e a borracha já vêm com `_1`..`_3` no nome do padrão) */
export const VARIANTES_BANCO: Readonly<Record<string, number>> = { parede: 3, lancamento: 3, ringout: 2, parou: 2 };

/** os nomes lógicos do banco, sem o prefixo (o manifesto tem cada um com `cc0_`); o teste os confere contra o mapa.ts e os arquivos */
export const NOMES_BANCO: readonly string[] = [
  ...['leve', 'medio', 'forte', 'fortissimo'].flatMap((n) => [1, 2, 3].map((i) => `choque_${n}_${i}`)),
  ...['leve', 'forte'].flatMap((n) => [1, 2, 3].map((i) => `borracha_${n}_${i}`)),
  ...Object.entries(VARIANTES_BANCO).flatMap(([nome, n]) => Array.from({ length: n }, (_, i) => `${nome}_${i + 1}`)),
  'contagem_321', 'contagem_go', 'ui_pausa', 'ui_confirma', 'ui_cursor'
];

const comPrefixo = (nome: string, volume: number, taxa: number): Disparo => ({ nome: PREFIXO_BANCO + nome, volume, taxa });

/** o final `_n` do nome do padrão (1 a 3), ou 0 se não tem */
const variacaoDoNome = (nome: string): number => Number(/_(\d)$/.exec(nome)?.[1] ?? 0);

/**
 * O que tocar no lugar de `d` com o banco CC0. Choque e borracha: o mesmo nome com o prefixo (a variação vem do rodízio do mapa.ts). Parede: o som
 * próprio dela, com a mesma variação que o padrão sorteou para o choque fortíssimo. Lançamento, ring out e parou: `n` (quantas vezes aquele som já tocou,
 * contado pelo `Sfx`, que não zera a cada rodada) gira as variações; contagem: o mesmo nome. Volume e taxa são os do disparo padrão.
 */
export function disparoDoBanco(d: Disparo, origem: Origem, n: number): Disparo {
  if (origem === 'parede') return comPrefixo(`parede_${variacaoDoNome(d.nome) || 1}`, d.volume, d.taxa);
  const variantes = VARIANTES_BANCO[d.nome];
  return comPrefixo(variantes ? `${d.nome}_${(n % variantes) + 1}` : d.nome, d.volume, d.taxa);
}

/**
 * O que tocar de verdade: o som do banco se ele existe no manifesto; senão (manifesto velho, sem `npm run sfx` de novo) o disparo padrão, para a
 * batalha não ficar muda.
 */
export function comFallbackBanco(d: Disparo, origem: Origem, n: number, tem: (nome: string) => boolean): Disparo[] {
  const x = disparoDoBanco(d, origem, n);
  return tem(x.nome) ? [x] : [d];
}

/** UI nas teclas Espaço (pausa), S (seleção) e V (troca de look): as mesmas do 3DS (extras-3ds.ts), com os sons do banco; vazio nas outras */
export function uiDoBanco(code: string, tem: (nome: string) => boolean): Disparo[] {
  return uiDaTecla(code).map((d) => comPrefixo(d.nome.slice(PREFIXO_3DS.length), d.volume, d.taxa)).filter((d) => tem(d.nome));
}

/** quais opções de som estão ligadas (o `Sfx` as lê de opcoes-3ds.ts e banco-estado.ts) */
export interface ModoSom { readonly sons3ds: boolean; readonly cc0: boolean }

/**
 * O que o `Sfx` toca de um disparo do mapa.ts: o conjunto do 3DS se ele está ligado (ele ganha do banco), senão o banco CC0 se ele está ligado, senão o
 * próprio disparo (as duas desligadas: exatamente os sons de hoje, o mesmo objeto).
 */
export function disparosFinais(d: Disparo, origem: Origem, n: number, tem: (nome: string) => boolean, modo: ModoSom): Disparo[] {
  if (modo.sons3ds) return comFallback(d, origem, tem);
  return modo.cc0 ? comFallbackBanco(d, origem, n, tem) : [d];
}

/** O que o `Sfx` toca numa tecla (Espaço, S, V): a UI do 3DS ou a do banco CC0, na mesma precedência; vazio com as duas desligadas. */
export function uiFinal(code: string, tem: (nome: string) => boolean, modo: ModoSom): Disparo[] {
  if (modo.sons3ds) return uiDaTecla(code);
  return modo.cc0 ? uiDoBanco(code, tem) : [];
}
