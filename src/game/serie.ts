// claude---(batalha-serie-relogio)
// F1, a série ao vivo: guarda o placar entre as rodadas de um mesmo par, conta cada rodada UMA vez, fecha a série e deixa a
// revanche. Puro (sem DOM, sem sim): a tela chama `aoLancar` a cada rodada e `registrar` quando a rodada tem resultado.
import { PLACAR_INICIAL, somarRodada } from './placar.ts';
import type { Placar, Regras, ResultadoRodada } from './placar.ts';

export class Serie {
  private atual: Placar = PLACAR_INICIAL;
  private chave = '';
  private contada: unknown = null;

  get placar(): Placar { return this.atual; }
  /** a série acabou (alguém chegou a `pontosParaVencer`): o próximo lançamento é a revanche */
  get fim(): boolean { return this.atual.vencedor !== null; }
  /** a rodada `rodada` (a da tela) já entrou no placar */
  contou(rodada: unknown): boolean { return this.contada === rodada; }

  /** Número da rodada na tela: a que está em jogo (ou a que acabou de ser decidida); na série fechada, a última. */
  numero(rodada: unknown): number {
    const feitas = this.atual.rodadas.length;
    return this.contou(rodada) || this.fim ? Math.max(1, feitas) : feitas + 1;
  }

  /**
   * Chamar a cada lançamento, com a chave do confronto (par + estádio + preset...). Mesma chave e série aberta: a série continua
   * (R no meio da rodada anula a rodada sem pontuar). Chave nova, ou série fechada: série nova (a revanche). Devolve true se zerou.
   */
  aoLancar(chave: string): boolean {
    const zera = chave !== this.chave || this.fim;
    this.chave = chave;
    if (zera) { this.atual = PLACAR_INICIAL; this.contada = null; }
    return zera;
  }

  /** Põe o resultado da rodada no placar, uma vez por rodada. Devolve false se já contada (ou série fechada). */
  registrar(rodada: unknown, resultado: ResultadoRodada, regras: Regras): boolean {
    if (this.contada === rodada || this.fim) return false;
    this.contada = rodada;
    this.atual = somarRodada(this.atual, resultado, regras);
    return true;
  }
}
