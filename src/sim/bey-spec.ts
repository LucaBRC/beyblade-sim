// claude---(sim-bey-spec)
// O único formato de bey que o sim conhece. Tudo em SI, já resolvido (sem faixa, sem fonte).
// Quadro do corpo: origem no centro de massa, eixo de simetria = +Y do corpo.

export type FormaPonta = 'flat' | 'borracha' | 'bola' | 'afiada';

export interface PontaSpec {
  readonly forma: FormaPonta;
  /** flat/borracha: raio do disco de apoio; bola/afiada: raio da esfera. m */
  readonly raio: number;
  /** coeficiente de atrito ponta × estádio */
  readonly atrito: number;
  /** raio efetivo do atrito de giro (torque máx = atrito·N·raioGiro). Na flat é o valor de borda. m */
  readonly raioGiro: number;
  /** flat/borracha: inclinação em que o apoio passa do disco inteiro para a borda. rad */
  readonly anguloTransicao: number;
  /** ponta que gira solta (ES). Guardado para o 1B; o sim do 1A ignora. */
  readonly solta: boolean;
}

export interface BeySpec {
  readonly id: string;
  readonly nome: string;
  /** +1 giro direito (horário visto de cima), -1 giro esquerdo */
  readonly sentido: 1 | -1;
  /** kg */
  readonly massa: number;
  /** momento de inércia transversal em torno do centro de massa, kg·m² */
  readonly I1: number;
  /** momento de inércia axial, kg·m² */
  readonly I3: number;
  /** altura do centro de massa acima do fundo da ponta, m */
  readonly l: number;
  readonly ponta: PontaSpec;
  /** roda de metal: raio máximo e altura da base acima do fundo da ponta, m */
  readonly roda: { readonly raio: number; readonly alturaBase: number };
  /** arrasto do ar: torque = -(k1 + k2·|ω|)·ω */
  readonly ar: { readonly k1: number; readonly k2: number };
  /** restituição ponta × estádio */
  readonly restituicao: number;
}
