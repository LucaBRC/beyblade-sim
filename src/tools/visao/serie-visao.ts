// claude---(batalha-serie-relogio)
// F1 na tela: liga a série (src/game/serie.ts) à batalha ao vivo. Com o toggle `arcade.partida.serie` desligado, nada muda
// (uma rodada, R recomeça). Ligado: o placar vive entre as rodadas do mesmo par; o resultado entra uma vez, quando o vencedor
// já foi liberado na tela (a encenação do VFX não revela o placar antes); R depois do resultado = próxima rodada, depois do
// fim da série = revanche, no meio da rodada = anula a rodada sem pontuar. Só lê a rodada; não escreve nela.
import type { Lado, Placar, Regras } from '../../game/placar.ts';
import { Serie } from '../../game/serie.ts';
import type { Rodada } from './batalha.ts';

/** O que o HUD e o aviso mostram da série neste quadro. */
export interface DaSerie {
  readonly numero: number;
  readonly placar: Placar;
  readonly pontosParaVencer: number;
  readonly fim: boolean;
  readonly vencedor: Lado | null;
}

const LADO = ['VERMELHO', 'AZUL'] as const;

export class SerieNaTela {
  private readonly serie = new Serie();
  private ligada = false;
  private ultima: DaSerie | null = null;

  /** A cada lançamento: `chave` = par + estádio + preset (mudou, a série recomeça). */
  aoLancar(ligada: boolean, chave: string): void {
    this.ligada = ligada;
    this.ultima = null;
    if (ligada) this.serie.aoLancar(chave);
  }

  /** A cada quadro: registra o resultado (uma vez, se liberado) e devolve a série, ou null com o toggle desligado. */
  quadro(r: Rodada, regras: Regras | null, liberado: boolean): DaSerie | null {
    if (!this.ligada || !regras) return (this.ultima = null);
    if (r.resultado && liberado) this.serie.registrar(r, r.resultado, regras);
    const placar = this.serie.placar;
    return (
      this.ultima = {
        numero: this.serie.numero(r), placar, pontosParaVencer: regras.pontosParaVencer, fim: this.serie.fim && this.serie.contou(r), vencedor: placar.vencedor
      }
    );
  }

  /** A série do último quadro (o aviso do resultado lê daqui). */
  get atual(): DaSerie | null { return this.ultima; }
}

/** A tecla R pede o quê? (o texto do aviso e do HUD) */
export const acaoDoR = (s: DaSerie | null): string => (s ? (s.fim ? 'R revanche' : 'R próxima rodada') : 'R relança');

/** Título e linha extra do fim da série ("VERMELHO VENCE A SÉRIE", "3 × 1"). */
export const fimDaSerie = (s: DaSerie): { titulo: string; placar: string } => ({
  titulo: `${LADO[s.vencedor ?? 0]} VENCE A SÉRIE`, placar: `${s.placar.pontos[0]} × ${s.placar.pontos[1]}`,
});
