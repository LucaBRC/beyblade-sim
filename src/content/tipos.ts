// claude---(content-tipos)
// Tipos dos arquivos de dados: o que o autor escreve em data/. Valores em SI, com fonte.
import type { FormaPonta } from '../sim/bey-spec.ts';
import type { Medida, Valor } from './autoria.ts';

interface PecaBase {
  readonly id: string;
  readonly nome: string;
  readonly massa: Medida;
  /** id de data/geometria/<id>.gerado.ts */
  readonly geometria: string;
  /** modelo 3D de origem (opcional, só para o visual) */
  readonly modelo?: string;
}

export interface Tip extends PecaBase {
  readonly forma: FormaPonta;
  readonly raio: Valor;
  readonly atrito: Valor;
  readonly raioGiro: Valor;
  readonly solta?: boolean;
}
export interface Track extends PecaBase { readonly altura: Medida }
export type MetalWheel = PecaBase;
export type ClearWheel = PecaBase;
export type Face = PecaBase;

export interface Bey {
  readonly id: string;
  readonly nome: string;
  readonly sentido: 'direita' | 'esquerda';
  /** ids das peças */
  readonly pecas: {
    readonly face: string;
    readonly clearWheel: string;
    readonly metalWheel: string;
    readonly track: string;
    readonly tip: string;
  };
  /** altura da base da roda de metal acima do fundo da ponta */
  readonly alturaDaRoda: Valor;
}

export interface Estadio {
  readonly id: string;
  readonly nome: string;
  /** id de data/estadios/<id>.alturas.gerado.ts */
  readonly alturas: string;
  /** fator aplicado à grade (passo, origem e alturas), adimensional */
  readonly escala: Medida;
}

export interface Fisica {
  readonly arK1: Valor;
  readonly arK2: Valor;
  readonly restituicao: Valor;
  readonly anguloTransicaoFlat: Valor;
  readonly lancadorRpm: Valor;
}
