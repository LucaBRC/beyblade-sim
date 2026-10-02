// claude---(catalogo)
// Camada arcade: os botões de jogo (data/arcade.ts), fora da física base. O sim não conhece este arquivo: o content
// compila os números para BeySpec, Arena e o giro do lançador (compilar-lancador.ts). Só tipo e esquema aqui,
// para o carregar.ts importar sem ciclo.
import { z } from 'zod';
import type { Faixa, Medida, Valor } from './autoria.ts';
import { esquemaFaixa, esquemaMedida, esquemaValor } from './esquemas.ts';

export interface Arcade {
  readonly estadio: {
    /** referência à escala do estádio (data/estadios/<id>.ts): mesmo objeto, sem copiar o número; adimensional */
    readonly escala: Medida;
  };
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
  estadio: z.strictObject({
    escala: esquemaMedida.refine((m) => m.si > 0, { message: 'escala deve ser > 0', path: ['si'] }),
  }),
  lancador: z.strictObject({ rpmMax: esquemaValor, forcaMin: esquemaFaixa, forcaMax: esquemaFaixa }),
});
