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
}

export const esquemaArcade: z.ZodType<Arcade> = z.strictObject({
  lancador: z.strictObject({ rpmMax: esquemaValor, forcaMin: esquemaFaixa, forcaMax: esquemaFaixa }),
});
