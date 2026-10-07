// claude---(content-tipos)
// Tipos dos arquivos de dados: o que o autor escreve em data/. Valores em SI, com fonte.
import type { FormaPonta, Material } from '../sim/bey-spec.ts';
import type { Faixa, Fonte, Medida, Valor } from './autoria.ts'; // claude---(estadio-real) claude---(janela-arcade) Fonte
import type { ParMaterial } from './tipos-fisica.ts'; // claude---(a1-colunas)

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
  /**
   * claude---(ray-striker) ponta composta (CS), só com o toggle fisica.pontaCsComposta ligado: o ápice passa a ter `atritoApice` e `raioGiroApice`
   * (a S calibrada) e o anel de borracha (círculo de raio `anel.raio` a `anel.folga` acima do fundo) entra pela inclinação (sim/tips/composta.ts).
   * Desligado, é ignorada
   */
  readonly composta?: {
    readonly atritoApice: Valor; readonly raioGiroApice: Valor;
    readonly anel: { readonly raio: Valor; readonly folga: Valor; readonly atrito: Valor; readonly raioGiro: Valor; readonly correcaoMaxima: Valor };
  };
}

export interface Tip extends PecaBase, ContatoDaPonta {
  /** claude---(sistema-4d) fundo 4D (X:D, F:D): a ponta inclui o track, e o bey não tem track. O contorno de colisão
   * da peça vale só acima de `contornoAcimaDe` (m, no quadro da malha): abaixo é a ponta, que já toca pelo modelo dela */
  readonly fundo4d?: { readonly contornoAcimaDe: Medida };
  /** claude---(sistema-4d) contatos alternativos da mesma peça (a escolha é do modo do bey; massa e malha não mudam) */
  readonly variantes?: Readonly<Record<string, ContatoDaPonta>>;
}
export interface Track extends PecaBase {
  readonly altura: Medida;
  /** claude---(modos-motor) as alturas extremas da peça quando ela muda de altura (TH170: 17,0 e 22,0 mm); a `altura` é a pose de fábrica e tem de estar
   *  entre elas. São dois fatos medidos (Medida, só leitura no catálogo), não uma faixa de tuning. É o limite do `alturaDoTrack` de um modo; ausente: a peça
   *  tem uma altura só. */
  readonly faixaDeAltura?: { readonly de: Medida; readonly ate: Medida }; // `de`/`ate`, não min/max: o catálogo toma {min, max} por uma Faixa de tuning
}
// claude---(material-peca) o do contorno desta peça (ausente: o do encaixe: metal na roda de metal, plástico na clear wheel)
interface PecaComMaterial extends PecaBase { readonly material?: Material }
/**
 * claude---(oficina-soltas) `giro`: o sentido da roda quando nenhum bey de fábrica a usa (sem bey nem `giro`, vale `direita`). Mesmo vocabulário de
 * `Bey.sentido`.
 */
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
  /** claude---(modos-ui) uma linha: o que muda na peça e o efeito declarado (aviso do K e title do chip na seleção); sem fonte, só o que muda na peça */
  readonly descricao?: string;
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
  /** claude---(modos-motor) a clear wheel em outra pose (virada, trocada): a malha dela neste modo, id de data/geometria. Mesma regra da `geometriaDaRoda`:
   *  massa e pilha são as da peça (a pose de fábrica); inércia e contorno vêm desta malha. */
  readonly geometriaDaClear?: string;
  /** claude---(modos-motor) a clear wheel girada no eixo (Destroyer sobre a Gravity, 180°), rad no sentido de θ do contorno; múltiplo de 2π/n.
   *  Gira só o contorno da clear wheel: massa e inércia não mudam (o sim trata o bey como corpo de revolução) */
  readonly giroDaClear?: Valor;
  /** claude---(modos-motor) o track em outra pose (asas viradas, disco virado): a malha dele neste modo, id de data/geometria.
   *  Mesma regra da `geometriaDaRoda` */
  readonly geometriaDoTrack?: string;
  /** claude---(modos-motor) a altura do track neste modo (TH170: 17,0 / 19,5 / 22,0 mm), dentro da `faixaDeAltura` da peça. A roda, a clear wheel e a face
   *  sobem `alturaDoTrack − track.altura` sobre a ponta (hR); o track sobe junto com a roda (aproximação: o trecho que a peça estica por baixo não entra) */
  readonly alturaDoTrack?: Valor;
  /** claude---(modos-motor) restrição de par: o modo só existe com esta roda de metal (o Boost do BD145 só funciona com a Hades). A carga recusa o bey
   *  com outra roda e a Oficina não monta o combo com ela (mesmo caminho do `PARES_EXCLUSIVOS`) */
  readonly soComRoda?: string;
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
  /**
   * claude---(estadios-ajuste) fator só das alturas (multiplica depois da `escala`), adimensional, padrão 1: deixa a rampa mais íngreme sem mexer no diâmetro
   */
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

// claude---(a1-colunas) o que saiu para tipos-fisica.ts continua exportado daqui
export type { Fisica, Elasticidade, ContatoMacio, ParMaterial, Regras } from './tipos-fisica.ts';
