// claude---(leva-efeitos-sons)
// O conjunto "sons do 3DS" na hora de tocar. O manifesto (pipeline/sfx-3ds.ts) traz as chaves `ds3_*`: o mesmo nome lógico do conjunto
// padrão com o prefixo, mais as que só o 3DS tem. Com a opção ligada, cada disparo do mapa.ts (o mesmo roteamento por força, rodízio
// e cooldown) troca para a chave `ds3_` e ganha os extras do 3DS; desligada, nada passa por aqui. Puro. O zumbido do giro
// (`ds3_giro_*`) e a música de vitória o dono cortou (03-10-2026): ficam fora, nenhuma regra abaixo os chama.

import type { Disparo } from './mapa.ts';

export const PREFIXO_3DS = 'ds3_';

/** de onde veio o disparo: a parede reaproveita os nomes do choque fortíssimo no conjunto padrão, e no 3DS tem som próprio */
export type Origem = 'choque' | 'parede' | 'fato';

const so = (nome: string, volume: number): Disparo => ({ nome: PREFIXO_3DS + nome, volume, taxa: 1 });

/** O que tocar no lugar de `d` com o conjunto do 3DS ligado (o principal trocado e os extras). */
export function disparosDo3ds(d: Disparo, origem: Origem): Disparo[] {
  if (origem === 'parede') return [{ nome: `${PREFIXO_3DS}parede`, volume: d.volume, taxa: d.taxa }];
  const lista: Disparo[] = [{ ...d, nome: PREFIXO_3DS + d.nome }];
  // fortíssimo: o impacto do especial por cima (o jogo não tem sinal do Especial no render: é uma Investida com um flag)
  if (d.nome.startsWith('choque_fortissimo')) lista.push(so('especial_impacto', 0.6));
  else if (d.nome === 'lancamento') lista.push(so('lancador', 0.8)); // o rasgo da corda junto do tiro
  else if (d.nome === 'ringout') lista.push(so('torcida', 0.5)); // torcida no fim (pode ser o que o dono cortou: ver o aviso do Em teste)
  else if (d.nome === 'parou') lista.push(so('multidao', 0.4));
  return lista;
}

/**
 * O que tocar de verdade: o conjunto do 3DS se o som principal existe no manifesto; senão (manifesto velho, sem `npm run sfx` de novo)
 * o disparo padrão, para a batalha não ficar muda. Os extras só tocam se existirem.
 */
export function comFallback(d: Disparo, origem: Origem, tem: (nome: string) => boolean): Disparo[] {
  const lista = disparosDo3ds(d, origem);
  return tem(lista[0]!.nome) ? lista.filter((x) => tem(x.nome)) : [d];
}

/** UI do 3DS nas teclas Espaço (pausa), S (seleção) e V (troca de look); vazio nas outras. O R não: ele relança a rodada e o `pararTudo` cortaria o som. */
export function uiDaTecla(code: string): Disparo[] {
  if (code === 'Space') return [so('ui_pausa', 0.7)];
  if (code === 'KeyS') return [so('ui_confirma', 0.7)];
  if (code === 'KeyV') return [so('ui_cursor', 0.6)];
  return [];
}
