// claude---(content-tipos)
// Tipos dos arquivos de dados: o que o autor escreve em data/. Valores em SI, com fonte.
import type { FormaPonta, Material } from '../sim/bey-spec.ts';
import type { ChavePar } from '../sim/materiais.ts'; // claude---(content-1b)
import type { Faixa, Fonte, Medida, Valor } from './autoria.ts'; // claude---(estadio-real) claude---(janela-arcade) Fonte

// claude---(janela-arcade) tipo oficial (Takara Tomy, pela Beywiki): agrupa os cartões da janela arcade; não é número
export const TIPOS_BEY = ['ataque', 'defesa', 'stamina', 'equilibrio'] as const;
export type TipoBey = (typeof TIPOS_BEY)[number];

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
  // claude---(content-1b) ponta solta (ES): eixo interno; ausentes valem 0
  readonly atritoInterno?: Valor;
  readonly raioInterno?: Valor;
}
export interface Track extends PecaBase { readonly altura: Medida }
export type MetalWheel = PecaBase;
export type ClearWheel = PecaBase;
export type Face = PecaBase;

export interface Bey {
  readonly id: string;
  readonly nome: string;
  readonly sentido: 'direita' | 'esquerda';
  /** claude---(janela-arcade) tipo oficial (Attack, Defense, Stamina, Balance) e de onde veio */
  readonly tipo: TipoBey;
  readonly fonteTipo: Fonte;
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

/** Tornado Ridge: crista anelar em ressalto, subida curta por dentro e descida longa por fora (ver crista.ts). */
export interface Crista {
  /** raio do centro da crista, m */
  readonly raio: Medida;
  /** altura do pico, m */
  readonly altura: Faixa;
  // claude---(crista-ressalto)
  /** largura da subida, do lado do centro, m */
  readonly flancoDentro: Faixa;
  /** largura da descida, do lado de fora, m */
  readonly flancoFora: Faixa;
}

export interface Estadio {
  readonly id: string;
  readonly nome: string;
  /** id de data/estadios/<id>.alturas.gerado.ts */
  readonly alturas: string;
  /** fator aplicado à grade (passo, origem e alturas), adimensional */
  readonly escala: Medida;
  // claude---(estadio-real) o raio de fora não é mais fixo: vem da parede medida no mapa de altura + esta margem
  /** distância além da face de fora da parede em que o centro do bey conta como fora, m (em mm reais; cresce com a escala) */
  readonly margemFora: Faixa;
  /** claude---(estadio-real) relevo que o mapa gerado não traz (Tornado Ridge); somado na compilação */
  readonly crista?: Crista;
  // claude---(arena-contato) atrito e quique do contorno do bey contra a superfície do estádio, por material
  readonly contato: Readonly<Record<Material, ParMaterial>>;
}

export interface Fisica {
  /** multiplicador do arrasto de disco liso (lâminas e borda), ≥ 1 */ // claude---(ar-geometrico)
  readonly arFormato: Valor;
  readonly restituicao: Valor;
  // claude---(ponta-johnson) anguloTransicaoFlat aposentado: a ponta plana usa a elasticidade (rigidez-ponta.ts)
  readonly lancadorRpm: Valor;
  // claude---(content-1b) coeficientes por par de materiais (bey × bey e roda × estádio)
  readonly materiais: Readonly<Record<ChavePar, ParMaterial>>;
  // claude---(f2b-ligar) contato macio (borracha × ABS e × zamak): ausentes = todos os pares rígidos
  /** módulo de Young (Pa) e Poisson de cada material. claude---(ponta-johnson) a ponta plana precisa dela (k da inclinação) */
  readonly elasticidade?: Readonly<Record<Material, Elasticidade>>;
  readonly contatoMacio?: ContatoMacio;
}

// claude---(f2b-ligar)
export interface Elasticidade {
  readonly E: Valor;
  readonly nu: Valor;
}

/** o choque de referência que dá a rigidez da mola do par macio (src/sim/macio-par.ts) */
export interface ContatoMacio {
  /** claude---(f2b-ligar) false = todos os pares rígidos (o padrão: a mola não age no choque, plano f2b-ligar) */
  readonly ligado: boolean;
  /** velocidade normal, m/s */
  readonly vReferencia: Valor;
  /** massa efetiva normal, kg */
  readonly massaReferencia: Valor;
  /** raio local da borracha, m */
  readonly raioBorracha: Valor;
}

// claude---(content-1b)
export interface ParMaterial {
  readonly atrito: Valor;
  readonly restituicao: Valor;
  /** claude---(restituicao-velocidade) velocidade de escoamento (m/s); ausente = restituição constante */
  readonly escoamento?: Valor;
}

/** data/regras.ts — pontuação da partida (spec §5). Mesmo formato do `Regras` do game. */
export interface Regras {
  readonly pontosRingOut: number;
  readonly pontosSleepOut: number;
  readonly pontosParaVencer: number;
}
