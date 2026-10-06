// claude---(a1-colunas)
// Tipos dos dados de física (Fisica, elasticidade, contato macio, par de materiais, Regras); saíram de tipos.ts pelo limite de 200 linhas.
import type { Material } from '../sim/bey-spec.ts';
import type { ChavePar } from '../sim/materiais.ts';
import type { Valor } from './autoria.ts';

export interface Fisica {
  /** multiplicador do arrasto de disco liso (lâminas e borda), ≥ 1 */ // claude---(ar-geometrico)
  readonly arFormato: Valor;
  /** claude---(wd-crista) toggle 0/1 (> 0,5 liga): contato exato da bola com o relevo; padrão desligado (tuning 0) */
  readonly contatoBolaExato?: Valor;
  /** claude---(ray-striker) toggle 0/1 (> 0,5 liga): a ponta composta da CS (ápice de plástico + anel de borracha pela inclinação); padrão desligado */
  readonly pontaCsComposta?: Valor;
  // claude---(f6-baixos) claude---(choque-especulativo) claude---(choque-geometrico) claude---(correcao-chao) claude---(f3-normal)
  readonly choqueSemQuiqueEspeculativo?: Valor; readonly choqueFechamentoGeometrico?: Valor; readonly correcaoChaoMaxima?: Valor;
  readonly normalGradienteExato?: Valor; readonly arSoNoEixo?: Valor;
  /** claude---(calibrar-pontas) toggle 0/1 (> 0,5 liga): limita o ângulo da normal horizontal do choque bey × bey à radial; padrão desligado */
  readonly choqueNormalLimitada?: Valor;
  /** claude---(calibrar-pontas) com o toggle: tan do ângulo máximo entre a normal horizontal e a radial do alvo (0 = radial pura) */
  readonly choqueTangenteMax?: Valor;
  /**
   * claude---(calibrar-pontas) toggle 0/1 (só junto com a limitada): o teto vale para o toque leve; a normal do flanco volta até choqueVelocidadeForte (m/s)
   */
  readonly choqueNormalPorForca?: Valor;
  readonly choqueQuiqueGeometrico?: Valor; // claude---(calibrar-pontas) toggle 0/1: o especulativo bey × bey quica pela aproximação dos centros (preparar.ts)
  readonly choqueVelocidadeForte?: Valor;
  /** claude---(calibrar-pontas) toggle 0/1: a crista freia quem sai andando (crista-segura.ts); e a velocidade para passar, m/s */
  readonly cristaSegura?: Valor; readonly cristaSeguraVelocidade?: Valor;
  /** claude---(calibrar-pontas) toggle 0/1: com a pós-rodada, quem para segue com colisão até assentar */
  readonly paradoSegue?: Valor;
  readonly restituicao: Valor;
  // claude---(ponta-johnson) anguloTransicaoFlat aposentado: a ponta plana usa a elasticidade (rigidez-ponta.ts)
  readonly lancadorRpm: Valor;
  // claude---(content-1b) coeficientes por par de materiais (bey × bey e roda × estádio)
  readonly materiais: Readonly<Record<ChavePar, ParMaterial>>;
  // claude---(f2b-ligar) contato macio (borracha × ABS e × zamak): ausentes = todos os pares rígidos
  /** módulo de Young (Pa) e Poisson de cada material. claude---(ponta-johnson) a ponta plana precisa dela (k da inclinação) */
  readonly elasticidade?: Readonly<Record<Material, Elasticidade>>;
  readonly contatoMacio?: ContatoMacio;
  // claude---(pos-rodada) a mesa em volta do estádio (só a batalha usa): o par madeira × material e o tamanho
  readonly madeira?: Readonly<Record<Material, ParMaterial>>;
  readonly mesa?: { readonly largura: Valor; readonly profundidade: Valor; readonly queda: Valor };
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
