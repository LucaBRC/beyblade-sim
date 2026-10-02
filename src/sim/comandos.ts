// claude---(sim-comandos)
// Tudo que entra no sim de fora passa por aqui, com o tick em que vale. A fila vai para o replay.
// E tudo que o sim relata para fora é um fato; quem pontua é o game.

export interface LaunchParams {
  /** posição do lançamento, m */
  readonly x: number;
  readonly z: number;
  /** inclinação do eixo em relação à vertical, rad (0 = em pé) */
  readonly inclinacao: number;
  /** direção horizontal, rad (0 = +x, π/2 = +z); o eixo inclina para esse lado */
  readonly direcao: number;
  /** velocidade horizontal na direção, m/s */
  readonly velocidade: number;
  /** giro, rad/s (positivo; o sentido vem do bey) */
  readonly omega: number;
  /** altura do fundo da ponta acima do chão no lançamento, m */
  readonly alturaQueda: number;
}

export interface ComandoLancar {
  readonly tick: number;
  readonly tipo: 'lancar';
  /** índice do corpo no mundo */
  readonly corpo: number;
  readonly params: LaunchParams;
}

export type Comando = ComandoLancar;

export type MotivoParada = 'sem-giro' | 'tombou';

export type Fato =
  | { readonly tick: number; readonly tipo: 'lancou'; readonly corpo: number }
  | { readonly tick: number; readonly tipo: 'parou'; readonly corpo: number; readonly motivo: MotivoParada };
