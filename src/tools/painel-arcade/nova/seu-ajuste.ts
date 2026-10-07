// claude---(janela-j)
// "Seu ajuste agora" (mockup B): só o que mudou em relação ao padrão do preset ativo, com o de → para e o reset por item. Puro.
// As chaves da J (arcade, golpes, rpm) saem do `EstadoJanela` (`mudouDoPadrao`: chave que o preset não tem não conta); as da aba Dev
// (o resto do catálogo) entram pela lista `dev`, já formatada por quem a mantém.
import { CONTROLES } from '../controles-nomeados.ts';
import { EM_TESTE, ligadoEm } from '../em-teste.ts';
import type { ItemTeste } from '../em-teste.ts';
import type { EstadoJanela } from '../estado-janela.ts';
import { formatar } from '../modelo.ts';
import type { Slider } from '../modelo.ts';
import { textoDe } from '../textos.ts';

export type Onde = 'Ajuste fino' | 'Extras' | 'Em teste' | 'Dev';

export interface Mudanca { readonly chave: string; readonly nome: string; readonly onde: Onde; readonly de: string; readonly para: string }

const EM_TESTE_POR_CHAVE = new Map(EM_TESTE.map((i) => [i.chave, i]));
const CHAVES_EM_TESTE = new Set(EM_TESTE.flatMap((i) => [...(i.numeros ?? []), ...Object.keys(i.conjunto ?? {})])); // claude---(opcoes-j) o conjunto
const CHAVES_FINO = new Set(CONTROLES.flatMap((c) => c.chaves));
/** as chaves com escolha nomeada (a paleta da seleção, o cenário): a lista mostra o nome ("Brasa"), não o número */
const ESCOLHAS = new Map(EM_TESTE.flatMap((i) => (i.opcoes ? [[i.chave, i.opcoes] as const] : [])));
const nomeDaEscolha = (chave: string, v: number): string | undefined => ESCOLHAS.get(chave)?.find((o) => o.valor === Math.round(v))?.nome;

const ondeDe = (chave: string): Onde => (
  EM_TESTE_POR_CHAVE.has(chave) || CHAVES_EM_TESTE.has(chave) ? 'Em teste' : CHAVES_FINO.has(chave) ? 'Ajuste fino' : 'Extras'
);

/**
 * O valor como a tela o mostra. Interruptor: "ligado/desligado" só quando o estado mudou; o graduado que segue ligado (firmeza 3 → 1,5) mostra o número.
 * Número: se de e para saem iguais com as casas do slider (atração 0 → 0,03), ganha casas até aparecer a diferença (no máximo 3).
 */
const texto = (s: Slider, item: ItemTeste | undefined, palavras: boolean, v: number): string => (
  palavras ? (ligadoEm(item!, v) ? 'ligado' : 'desligado') : nomeDaEscolha(s.chave, v) ?? formatar(s, v)
);
const comCasas = (s: Slider, de: number, para: number): [string, string] => {
  let casas = s.casas, a = formatar(s, de), b = formatar(s, para);
  while (a === b && casas < 3) { casas += 1; a = formatar({ ...s, casas }, de); b = formatar({ ...s, casas }, para); }
  return [a, b];
};

/** O que mudou nas chaves da J, na ordem dos sliders (a mesma da tela). */
export function mudancasDaJ(e: EstadoJanela): Mudanca[] {
  const lista: Mudanca[] = [];
  for (const s of e.sliders) {
    if (!e.mudouDoPadrao(s.chave)) continue;
    const item = EM_TESTE_POR_CHAVE.get(s.chave), padrao = e.padroes[s.chave]!, atual = e.valores[s.chave]!;
    const liga = item !== undefined && !item.soNumero && !item.opcoes; // interruptor: "desligado" → "ligado"
    const palavras = liga && ligadoEm(item, padrao) !== ligadoEm(item, atual);
    let de = texto(s, item, palavras, padrao), para = texto(s, item, palavras, atual);
    if (de === para) [de, para] = comCasas(s, padrao, atual);
    lista.push({ chave: s.chave, nome: item?.nome ?? textoDe(s.chave).nome, onde: ondeDe(s.chave), de, para });
  }
  return lista;
}

/** A lista inteira: as da J e as da aba Dev. */
export const todasMudancas = (e: EstadoJanela, dev: readonly Mudanca[]): Mudanca[] => [...mudancasDaJ(e), ...dev];
