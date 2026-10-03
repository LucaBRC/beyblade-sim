// claude---(catalogo)
// Camada arcade: os botões de jogo (data/arcade.ts), fora da física base. O sim não conhece este arquivo: o content
// compila os números para BeySpec, Arena e o giro do lançador (compilar-lancador.ts). Só tipo e esquema aqui,
// para o carregar.ts importar sem ciclo.
import { z } from 'zod';
import type { Faixa, Valor } from './autoria.ts';
import { esquemaFaixa, esquemaValor } from './esquemas.ts';

export interface Arcade {
  readonly lancador: {
    /** giro máximo do lançador, rad/s (a camada arcade pode passar da faixa real da WBO) */
    readonly rpmMax: Valor;
    /** fração de rpmMax no puxão mais fraco, adimensional */
    readonly forcaMin: Faixa;
    /** fração de rpmMax no puxão mais forte, adimensional */
    readonly forcaMax: Faixa;
  };
  // claude---(arcade-choque) só a batalha aplica (compilar-arcade.ts); ausente = a física pura
  /** choque bey × bey: força normal máxima do par, N (src/sim/arcade.ts) */
  readonly choque?: { readonly forca: Faixa };
  /** giro: multiplicador do arrasto do ar de cada bey, adimensional (1 = a física; menor = o giro dura mais) */
  readonly giro?: {
    readonly ar: Faixa;
    /** multiplicador do atrito de giro da ponta */
    readonly ponta?: Faixa;
    /** fração da perda de giro por batida bey × bey que fica */
    readonly pancada?: Faixa;
  };
  /** claude---(arcade-feel) estabilidade: taxa com que o L vai para a vertical no giro alto, 1/s (src/sim/arcade-estabilidade.ts) */
  readonly estabilidade?: { readonly firmeza: Faixa };
  /** claude---(arcade-feel) ponta: multiplicador do atrito de translação da ponta no chão, adimensional */
  readonly ponta?: { readonly tracao: Faixa };
  /** claude---(arcade-feel) jogo: segundos de sim por segundo real na batalha, adimensional (não é física) */
  readonly jogo?: { readonly velocidade: Faixa };
}

export const esquemaArcade: z.ZodType<Arcade> = z.strictObject({
  lancador: z.strictObject({ rpmMax: esquemaValor, forcaMin: esquemaFaixa, forcaMax: esquemaFaixa }),
  choque: z.strictObject({ forca: esquemaFaixa }).optional(), // claude---(arcade-choque)
  giro: z.strictObject({ ar: esquemaFaixa, ponta: esquemaFaixa.optional(), pancada: esquemaFaixa.optional() }).optional(), // claude---(arcade-choque)
  estabilidade: z.strictObject({ firmeza: esquemaFaixa }).optional(), // claude---(arcade-feel)
  ponta: z.strictObject({ tracao: esquemaFaixa }).optional(), // claude---(arcade-feel)
  jogo: z.strictObject({ velocidade: esquemaFaixa }).optional(), // claude---(arcade-feel)
});
