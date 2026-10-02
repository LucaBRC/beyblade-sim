// claude---(contratos-1b)
// Coeficientes de contato por par de materiais (bey × bey e roda × estádio). A tabela vem do
// content (data/fisica.ts); o sim só a consulta. O par não tem ordem: metal-borracha = borracha-metal.

import type { Material } from './bey-spec.ts';

export interface ParContato {
  /** coeficiente de atrito de Coulomb */
  readonly atrito: number;
  /** coeficiente de restituição na direção normal */
  readonly restituicao: number;
  // claude---(restituicao-velocidade)
  /** velocidade de escoamento, m/s: acima dela a restituição cai com (vY/v)^(1/4); ausente = e constante */
  readonly escoamento?: number;
  // claude---(f2b-ligar)
  /** par macio (borracha × ABS, borracha × zamak): a descrição elástica; o sim faz a mola (macio-par.ts). Ausente = rígido */
  readonly macio?: DescricaoMacia;
}

// claude---(f2b-ligar) contrato do contato macio (o content preenche, com o ζ da restituição; o sim converte em rigidez uma vez por par)
export interface DescricaoMacia {
  /** E* = 1/((1 − ν₁²)/E₁ + (1 − ν₂²)/E₂), Pa (Johnson 1985, §4.2) */
  readonly moduloEfetivo: number;
  /** raio local do contato, m */
  readonly raio: number;
  /** massa efetiva normal do choque de referência, kg */
  readonly massa: number;
  /** velocidade normal do choque de referência, m/s */
  readonly velocidade: number;
  /** ζ pedido ao soft step, da restituição do par (src/content/zeta-restituicao.ts) */
  readonly zeta: number;
}

export type ChavePar =
  | 'metal-metal' | 'metal-plastico' | 'metal-borracha'
  | 'plastico-plastico' | 'plastico-borracha' | 'borracha-borracha';

export type TabelaMateriais = Readonly<Record<ChavePar, ParContato>>;

const ORDEM: Record<Material, number> = { metal: 0, plastico: 1, borracha: 2 };

export function chavePar(a: Material, b: Material): ChavePar {
  return (ORDEM[a] <= ORDEM[b] ? `${a}-${b}` : `${b}-${a}`) as ChavePar;
}

export const parDe = (t: TabelaMateriais, a: Material, b: Material): ParContato => t[chavePar(a, b)];

/** Tabela neutra para testes e para mundos sem dados: sem atrito, sem quique. */
export function tabelaUniforme(par: ParContato): TabelaMateriais {
  return {
    'metal-metal': par, 'metal-plastico': par, 'metal-borracha': par,
    'plastico-plastico': par, 'plastico-borracha': par, 'borracha-borracha': par,
  };
}
