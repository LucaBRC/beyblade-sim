// claude---(sim-bey-spec)
// O único formato de bey que o sim conhece. Tudo em SI, já resolvido (sem faixa, sem fonte).
// Quadro do corpo: origem no centro de massa, eixo de simetria = +Y do corpo.

export type FormaPonta = 'flat' | 'borracha' | 'bola' | 'afiada';

// claude---(contratos-1b) material de contato e contorno da roda
export type Material = 'metal' | 'plastico' | 'borracha';

/**
 * Uma fatia horizontal do contorno do bey (roda, clear wheel, track), no quadro do corpo.
 * O contorno é o raio externo em N ângulos igualmente espaçados: amostra k no ângulo
 * θ = 2πk/N, medido de +x para +z do corpo. É o que bate no outro bey e na parede.
 */
export interface FaixaContorno {
  /** alturas da fatia acima do fundo da ponta, m (y0 < y1) */
  readonly y0: number;
  readonly y1: number;
  /** raio externo em cada ângulo, m */
  readonly raios: readonly number[];
  /** material em cada ângulo (mesmo índice de raios) */
  readonly materiais: readonly Material[];
}

export interface PontaSpec {
  readonly forma: FormaPonta;
  /** flat/borracha: raio do disco de apoio; bola/afiada: raio da esfera. m */
  readonly raio: number;
  /** coeficiente de atrito ponta × estádio */
  readonly atrito: number;
  /** raio efetivo do atrito de giro (torque máx = atrito·N·raioGiro). Na flat é o valor de borda. m */
  readonly raioGiro: number;
  // claude---(ponta-johnson) substitui o anguloTransicao (mistura linear até 2°)
  /**
   * flat/borracha: rigidez de inclinação da face, k = (4/3)·E*·a³ (punção plana circular inclinada; Johnson 1985, cap. 5).
   * O centro de pressão fica a e = min(a, k·s/(m·g)) do eixo (s: seno da inclinação). N·m/rad. Bola e afiada: não usam.
   */
  readonly rigidezInclinacao: number;
  // claude---(tirar-ponta-solta) a ponta solta (solta, atritoInterno, raioInterno) saiu: o torque de giro é atrito·N·raioGiro
  /** claude---(tirar-ponta-solta) SÓ DE DESIGN, não é física: bônus de E do v3 da antiga ponta solta (o sim não lê; atributos-v3.ts) */
  readonly estabilidadeLivre?: number;
  /** claude---(wd-crista) bola: contato exato da esfera com o relevo (tips/bola.ts), em vez do plano sob o centro. Ausente = desligado */
  readonly contatoExato?: boolean;
  /**
   * claude---(sistema-4d) troca pelo giro (F:D: SF em giro alto, borracha quando o giro cai). Sem estado: com
   * |giro| < abaixoDe (rad/s) a ponta ativa é `ponta` (que pode trocar de novo: cadeia). Ausente: a ponta não troca,
   * e nada muda (ponta-ativa.ts devolve esta mesma ponta antes de qualquer conta). Massa, inércia e `l` são do bey,
   * os mesmos em toda ponta da cadeia.
   */
  readonly troca?: { readonly abaixoDe: number; readonly ponta: PontaSpec };
  /**
   * claude---(ray-striker) ponta composta (CS, toggle fisica.pontaCsComposta): o ápice é a esfera `raio` e o anel de borracha é o círculo de raio
   * `raio` a `folga` acima do fundo da ponta (m); o contato é o mais fundo dos dois (tips/composta.ts). Ausente = a ponta de sempre (hash igual)
   */
  readonly anel?: {
    readonly raio: number; readonly folga: number; readonly atrito: number; readonly raioGiro: number;
    /** teto da correção de penetração do anel (m/s): a Baumgarte de 1 m/s devolvia energia (ganhos pequenos) com o anel já dentro do chão */
    readonly correcaoMaxima: number;
  };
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
  /** contorno de colisão, fatias de baixo para cima (não se sobrepõem) */
  readonly contorno: readonly FaixaContorno[];
  /** arrasto do ar (disco laminar, content/arrasto-ar.ts): torque = −c·|ω|^1,5, contra o giro. kg·m²·s^-0,5 */ // claude---(ar-geometrico)
  readonly ar: { readonly c: number };
  /** claude---(calibrar-pontas) só com fisica.choqueNormalLimitada: tan máx entre a normal horizontal do choque bey × bey e a radial do alvo */
  readonly choqueTangenteMax?: number;
  /** claude---(calibrar-pontas) só com fisica.choqueNormalPorForca: aproximação (m/s) a partir da qual vale a normal do flanco inteira */
  readonly choqueVelocidadeForte?: number;
  /** claude---(calibrar-pontas) só com fisica.choqueQuiqueGeometrico: o especulativo bey × bey quica pela aproximação dos centros (preparar.ts) */
  readonly quiqueGeometrico?: true;
  /** restituição ponta × estádio */
  readonly restituicao: number;
  /**
   * claude---(sistema-4d) frame que gira solto (Diablo no Ultimate Balance, escolhido pelo modo): o atrito dos choques
   * bey × bey nos ângulos de metal deste bey é escalado por este fator (aproximação: o frame livre gira com a batida em
   * vez de passar o tranco tangente ao corpo). Ausente: nada muda (frame-livre.ts devolve o atrito do par sem conta).
   */
  readonly escalaAtritoMetal?: number;
  /**
   * claude---(choque-especulativo) fisica.choqueSemQuiqueEspeculativo: no choque bey × bey, o ponto ainda separado não quica (só fecha a folga). Ausente: o de
   * hoje
   */
  readonly semQuiqueEspeculativo?: true;
  /**
   * claude---(choque-geometrico) fisica.choqueFechamentoGeometrico: o ponto bey × bey separado leva impulso só pelo que a folga fecha de fato
   * (fechamento-geo.ts)
   */
  readonly fechamentoGeometrico?: true;
  /** claude---(correcao-chao) fisica.correcaoChaoMaxima (< 1): teto da correção de penetração da ponta e da roda × estádio, m/s */
  readonly correcaoChao?: number;
  /** claude---(f6-baixos) fisica.arSoNoEixo: o arrasto do ar age só na componente de L ao longo do eixo (contato-chao.ts). Ausente: o de hoje (L inteiro) */
  readonly arSoNoEixo?: true;
}
