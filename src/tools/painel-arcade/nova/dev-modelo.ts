// claude---(janela-j)
// A aba Dev como dado: o catálogo INTEIRO do F1 (as 7 pastas, `montarPastas`), com busca e contagem. A conta é a do F1: nome, unidade, fator
// e faixa saem de `controleDe` (painel/modelo.ts); o campo numérico livre é o `siDaTela` de painel/faixa-ui.ts. Nada de conta nova. Puro.
import type { Parametro } from '../../../content/parametros.ts';
import { foraDaMedida, siDaTela } from '../../painel/faixa-ui.ts';
import { contarControles, montarPastas } from '../../painel/modelo.ts';
import type { Controle, Pasta } from '../../painel/modelo.ts';
import { casa } from './busca.ts';

export type { Controle, Pasta };

/** As pastas do F1 (Beys e peças, Materiais, Estádio, Física, Regras, VFX, Arcade) a partir do catálogo. */
export const pastasDoDev = (catalogo: readonly Parametro[]): Pasta[] => montarPastas(catalogo);

/** O texto em que a busca olha num controle: a chave, o rótulo e o nome do grupo. */
const textoDe = (c: Controle, grupo: string): string => `${c.chave} ${c.rotulo} ${grupo}`.replace(/\./g, ' ');

/** As pastas só com o que casa com a busca (busca vazia: tudo); grupo ou pasta sem nada some. */
export function filtrarPastas(pastas: readonly Pasta[], busca: string): Pasta[] {
  if (busca.trim() === '') return [...pastas];
  return pastas.map((p) => ({
    ...p, grupos: p.grupos.map((g) => ({ ...g, controles: g.controles.filter((c) => casa(busca, textoDe(c, g.nome))) })).filter((g) => g.controles.length > 0),
  })).filter((p) => p.grupos.length > 0);
}

export const contarDev = contarControles;

/** O valor do campo (unidade humana) → SI, como o F1 (pontas exatas, piso em 0); sem faixa (só leitura): undefined. */
export const siDoCampo = (c: Controle, humano: number): number | undefined => (c.faixa ? siDaTela(c.faixa, humano) : undefined);

/** O valor (SI) está fora da faixa medida? (o aviso "fora da faixa medida") */
export const foraDaFaixaMedida = (c: Controle, si: number): boolean => c.faixa !== null && foraDaMedida(si, c.faixa.minSi, c.faixa.maxSi);

/** O padrão (SI) de um controle: o valor do catálogo (tuning de disco), que a página já tem. */
export const padraoSi = (c: Controle): number => c.valorHumano / c.fator;
