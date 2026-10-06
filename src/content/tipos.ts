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

// claude---(sistema-4d) o contato da ponta com o estádio, separado da peça: a ponta, a troca e as variantes o usam
export interface ContatoDaPonta {
  readonly forma: FormaPonta;
  readonly raio: Valor;
  readonly atrito: Valor;
  readonly raioGiro: Valor;
  /** claude---(tirar-ponta-solta) só de design (não é física): bônus de E do v3 da antiga ponta solta; ausente = 0 */
  readonly estabilidadeLivre?: Valor;
  /** claude---(sistema-4d) troca pelo giro (F:D): abaixo de `abaixoDe` (rad/s, |giro|) o contato é o de `ponta` */
  readonly troca?: { readonly abaixoDe: Valor; readonly ponta: ContatoDaPonta };
}

export interface Tip extends PecaBase, ContatoDaPonta {
  /** claude---(sistema-4d) fundo 4D (X:D, F:D): a ponta inclui o track, e o bey não tem track. O contorno de colisão
   * da peça vale só acima de `contornoAcimaDe` (m, no quadro da malha): abaixo é a ponta, que já toca pelo modelo dela */
  readonly fundo4d?: { readonly contornoAcimaDe: Medida };
  /** claude---(sistema-4d) contatos alternativos da mesma peça (a escolha é do modo do bey; massa e malha não mudam) */
  readonly variantes?: Readonly<Record<string, ContatoDaPonta>>;
}
export interface Track extends PecaBase { readonly altura: Medida }
interface PecaComMaterial extends PecaBase { readonly material?: Material } // claude---(material-peca) o do contorno desta peça (ausente: o do encaixe: metal na roda de metal, plástico na clear wheel)
/** claude---(oficina-soltas) `giro`: o sentido da roda quando nenhum bey de fábrica a usa (sem bey nem `giro`, vale `direita`). Mesmo vocabulário de `Bey.sentido`. */
export interface MetalWheel extends PecaComMaterial { readonly giro?: 'direita' | 'esquerda' } // claude---(juntar-6)
export type ClearWheel = PecaComMaterial;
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
    /** claude---(sistema-4d) ausente: a ponta é um fundo 4D (com `fundo4d`), que faz o papel do track */
    readonly track?: string;
    readonly tip: string;
  };
  /** altura da base da roda de metal acima do fundo da ponta */
  readonly alturaDaRoda: Valor;
  /** claude---(integra-stl) roda 4D com o core no lugar da clear wheel (L-Drago Destroy): o fundo do core fica tanto abaixo do da roda */
  readonly clearWheelSobARoda?: Valor;
  /** claude---(integra-assets) idem para o track e a face (roda 4D de cubo fechado: o assento por varredura não acha a montagem) */
  readonly trackSobARoda?: Valor;
  readonly faceSobARoda?: Valor;
  /** claude---(sistema-4d) modos escolhidos antes do lançamento (4D, dual-spin); o primeiro é o padrão */
  readonly modos?: readonly ModoBey[];
}

// claude---(sistema-4d) um modo troca peças ou parâmetros do bey; o mundo recebe a spec já compilada nele
export interface ModoBey {
  readonly id: string;
  /** o que o HUD mostra */
  readonly nome: string;
  /** variante da ponta (`Tip.variantes`); ausente: o contato da própria peça */
  readonly ponta?: string;
  /** sentido de giro neste modo (dual-spin, ex. Gravity Destroyer); ausente: o do bey */
  readonly sentido?: 'direita' | 'esquerda';
  /** frame que gira solto (Diablo no Ultimate Balance): escala do atrito dos choques bey × bey nos ângulos de metal */
  readonly frameLivre?: Valor;
  /** claude---(integra-stl) frame girado no eixo (L-Drago Destroy no Absorção), rad no sentido de θ do contorno; múltiplo de 2π/n */
  readonly giroDaRoda?: Valor;
  /** claude---(modos-assets) frame em outra pose (virado, girado sobre o core, trocado): a malha da roda neste modo, id de data/geometria.
   *  A massa e a pilha (clear wheel e face sobre o core) são as da peça; inércia, contorno e raio vêm desta malha. */
  readonly geometriaDaRoda?: string;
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

/** claude---(bacia-bb10) rebaixo central de revolução, somado ao mapa gerado (ver bacia.ts) */
export interface Bacia {
  /** raio do disco plano do mapa gerado, onde a rampa existente começa, m */
  readonly raioDisco: Medida;
  /** raio onde o rebaixo acaba, m */
  readonly raio: Faixa;
  /** quanto o centro desce, m */
  readonly profundidade: Faixa;
}

export interface Estadio {
  readonly id: string;
  readonly nome: string;
  /** id de data/estadios/<id>.alturas.gerado.ts */
  readonly alturas: string;
  /** fator aplicado à grade (passo, origem e alturas), adimensional */
  readonly escala: Medida;
  /** claude---(estadios-ajuste) fator só das alturas (multiplica depois da `escala`), adimensional, padrão 1: deixa a rampa mais íngreme sem mexer no diâmetro */
  readonly escalaAltura?: Medida;
  // claude---(estadio-real) o raio de fora não é mais fixo: vem da parede medida no mapa de altura + esta margem
  /** distância além da face de fora da parede em que o centro do bey conta como fora, m (em mm reais; cresce com a escala) */
  readonly margemFora: Faixa;
  /** claude---(estadio-real) relevo que o mapa gerado não traz (Tornado Ridge); somado na compilação */
  readonly crista?: Crista;
  readonly bacia?: Bacia; // claude---(bacia-bb10)
  /** claude---(soleira-ajuste) altura da soleira dos bolsos, m; só para mapa gerado com `soleira` (perfil por mm, src/content/soleira.ts) */
  readonly soleira?: Faixa;
  // claude---(arena-contato) atrito e quique do contorno do bey contra a superfície do estádio, por material
  readonly contato: Readonly<Record<Material, ParMaterial>>;
}

export interface Fisica {
  /** multiplicador do arrasto de disco liso (lâminas e borda), ≥ 1 */ // claude---(ar-geometrico)
  readonly arFormato: Valor;
  /** claude---(wd-crista) toggle 0/1 (> 0,5 liga): contato exato da bola com o relevo; padrão desligado (tuning 0) */
  readonly contatoBolaExato?: Valor;
  readonly choqueSemQuiqueEspeculativo?: Valor; readonly choqueFechamentoGeometrico?: Valor; readonly correcaoChaoMaxima?: Valor; readonly normalGradienteExato?: Valor; readonly arSoNoEixo?: Valor; // claude---(f6-baixos) claude---(choque-especulativo) claude---(choque-geometrico) claude---(correcao-chao) claude---(f3-normal)
  /** claude---(calibrar-pontas) toggle 0/1 (> 0,5 liga): limita o ângulo da normal horizontal do choque bey × bey à radial; padrão desligado */
  readonly choqueNormalLimitada?: Valor;
  /** claude---(calibrar-pontas) com o toggle: tan do ângulo máximo entre a normal horizontal e a radial do alvo (0 = radial pura) */
  readonly choqueTangenteMax?: Valor;
  /** claude---(calibrar-pontas) toggle 0/1 (só junto com a limitada): o teto vale para o toque leve; a normal do flanco volta até choqueVelocidadeForte (m/s) */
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
