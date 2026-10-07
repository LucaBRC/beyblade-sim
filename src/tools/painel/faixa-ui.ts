// claude---(configs-livres)
// A faixa EDITÁVEL na interface (F1 e janela J), mais larga que a faixa medida do dado (`faixa(...)` em data/ não muda): o slider vai de
// min − 2·(max − min) até max + 2·(max − min), sem passar de 0 quando o parâmetro não pode ser negativo (faixa medida com min ≥ 0: massa,
// atrito, tempo, raio...). Interruptor e seletor (0/1, 0/1/2, 0 a 7, a família, o modelo, o nível da CPU) ficam na faixa do dado: índice
// fora do alcance não é liberdade, é erro. Faixa sem folga (min = max) só abre nos números do bloco arcade: ±1 (ou ±|valor|) em volta. Puro.
import { foraDaFaixaPermitido } from '../../content/carregar.ts';
import type { Parametro } from '../../content/parametros.ts';

const SELETORES: ReadonlySet<string> = new Set(['arcade.atracao.familia', 'controles.cpu.nivel']); // claude---(opcoes-j) sem a formulaTipo
const UNIDADES_DE_SELETOR: ReadonlySet<string> = new Set(['0/1', '0/1/2', '0 a 7']);

/** A faixa editável (mesma unidade da entrada) de um parâmetro com faixa [min, max]. */
export function faixaUi(p: Pick<Parametro, 'chave' | 'unidade'>, min: number, max: number): { min: number; max: number } {
  if (UNIDADES_DE_SELETOR.has(p.unidade) || SELETORES.has(p.chave)) return { min, max };
  const folga = 2 * (max > min ? max - min : Math.max(Math.abs(min), 1) / 2);
  return { min: min >= 0 ? Math.max(0, min - folga) : min - folga, max: max + folga };
}

/** O que a conversão precisa de uma faixa (o `Controle.faixa` do F1 e o `Slider` da J têm todos estes campos). */
export interface FaixaTela { min: number; max: number; uiMin: number; uiMax: number; minSi: number; maxSi: number }

/** Limita um valor (SI) que o dono digitou ou arrastou: interruptor e seletor ficam na faixa do dado; os outros só não passam de 0 quando a
 * faixa medida não tem valor negativo (massa, atrito, tempo, raio...). Para cima não há teto: o campo numérico aceita qualquer valor. */
export function limitarSi(f: FaixaTela, si: number): number {
  if (f.uiMin === f.min && f.uiMax === f.max) return Math.min(f.maxSi, Math.max(f.minSi, si));
  return f.minSi >= 0 && si < 0 ? 0 : si;
}

/** Como `limitarSi`, mas só com o modo livre da batalha ligado (`permitirForaDaFaixa`); no estrito (testes) o valor fica na faixa do dado, senão a
 * compilação lançaria. */
export const limitarNaBatalha = (f: FaixaTela, si: number): number => (foraDaFaixaPermitido() ? limitarSi(f, si) : Math.min(f.maxSi, Math.max(f.minSi, si)));

/** O valor da tela (unidade humana) → SI. Perto de uma ponta da faixa medida (meio passo) vira a ponta exata, como antes (a conta de
 * `humano / fator` poderia sair 1 ulp fora). */
export function siDaTela(f: FaixaTela & { passo: number; fator: number }, humano: number): number {
  const si = Math.abs(humano - f.min) <= f.passo / 2 ? f.minSi : Math.abs(humano - f.max) <= f.passo / 2 ? f.maxSi : humano / f.fator;
  return limitarSi(f, si);
}

/** O valor (SI) está fora da faixa medida do dado? (o aviso "fora da faixa medida") */
export const foraDaMedida = (si: number, minSi: number, maxSi: number): boolean => si < minSi || si > maxSi;
