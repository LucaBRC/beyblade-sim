// claude---(sim-comandos)
// Tudo que entra no sim de fora passa por aqui, com o tick em que vale. A fila vai para o replay.
// E tudo que o sim relata para fora é um fato; quem pontua é o game.

// claude---(fatos-contato)
import type { Vec3 } from '../core/vec3.ts';
import type { Material } from './bey-spec.ts';

export interface LaunchParams {
  /** posição do lançamento, m */
  readonly x: number;
  readonly z: number;
  /** inclinação do eixo em relação à vertical, rad (0 = em pé) */
  readonly inclinacao: number;
  /** direção horizontal, rad (0 = +x, π/2 = +z); o eixo inclina para esse lado */
  readonly direcao: number;
  /** velocidade horizontal na direção, m/s */
  readonly velocidade: number;
  /** giro, rad/s (positivo; o sentido vem do bey) */
  readonly omega: number;
  /** altura do fundo da ponta acima do chão no lançamento, m */
  readonly alturaQueda: number;
  // claude---(fase-lancamento)
  /** quanto a roda sai girada em torno do próprio eixo, rad: que parte do metal aponta para onde. Padrão 0 */
  readonly fase?: number;
}

export interface ComandoLancar {
  readonly tick: number;
  readonly tipo: 'lancar';
  /** índice do corpo no mundo */
  readonly corpo: number;
  readonly params: LaunchParams;
}

// claude---(fatos-contato) o especial: empurrão no centro de massa que custa uma fração do giro
export interface ComandoImpulso {
  readonly tick: number;
  readonly tipo: 'impulso';
  readonly corpo: number;
  /** impulso no centro de massa (sem torque), N·s, no quadro do mundo */
  readonly impulso: Vec3;
  /** fração do |L| removida, 0 a 1: L ← L·(1 − custoGiro) */
  readonly custoGiro: number;
}

// claude---(controles-manuais) o golpe manual do modo Arcade: abre uma janela por corpo com multiplicadores (os números já
// resolvidos vão no comando, então o replay não depende de data/controles.ts). O empurrão e o custo de giro do golpe vão num
// ComandoImpulso do mesmo tick. Onde a janela age: src/regras/arcade-golpes.ts.
export type NomeGolpe = 'investida' | 'bloqueio' | 'desvio';

export interface ComandoGolpe {
  readonly tick: number;
  readonly tipo: 'golpe';
  readonly corpo: number;
  readonly golpe: NomeGolpe;
  /** ticks de janela */
  readonly duracao: number;
  /** multiplicam o ATK e a DEF do corpo no dano do choque (1 = neutro) */
  readonly ataque: number;
  readonly defesa: number;
  /** multiplica o Δv horizontal que o choque dá ao corpo (o "coice"; 1 = a física) */
  readonly coice: number;
  /** multiplica o limite do atrito de translação da ponta (1 = a física) */
  readonly atrito: number;
  /** multiplica a fração do giro tirado pela ponta que fica (1 = a física; 0,5 = a ponta gasta metade) */
  readonly giroPonta: number;
  /** fração do dano absorvido (antes da defesa do golpe) devolvida ao agressor; 0 = não devolve */
  readonly devolve: number;
  /** ticks, do começo da janela, em que a devolução vale × perfeitoMult (o bloqueio perfeito) */
  readonly perfeitoTicks: number;
  readonly perfeitoMult: number;
  /** a janela acaba quando a 1ª sequência de choque do corpo termina (a estocada da Investida) */
  readonly ateContato: boolean;
  /** claude---(golpes-patch) multiplica o teto de força do choque arcade nos pares deste corpo durante a janela (a estocada da Investida
   *  passa do teto de 45 N); ausente = 1 */
  readonly teto?: number;
}

export type Comando = ComandoLancar | ComandoImpulso | ComandoGolpe; // claude---(controles-manuais)

export type MotivoParada = 'sem-giro' | 'tombou';

// claude---(contratos-1b) fatos de saída do estádio e de choque entre beys
// claude---(fatos-contato)
export type ParDeContato = 'ponta-chao' | 'roda-chao' | 'bey-bey';

export type Fato =
  | { readonly tick: number; readonly tipo: 'lancou'; readonly corpo: number }
  | { readonly tick: number; readonly tipo: 'parou'; readonly corpo: number; readonly motivo: MotivoParada }
  /** o centro passou do raio de fora do estádio; saida = índice em Arena.saidas, null = por cima da parede */
  | { readonly tick: number; readonly tipo: 'saiu'; readonly corpo: number; readonly saida: number | null }
  /**
   * Primeiro tick de um contato bey × bey (o contato pode durar vários ticks; só o começo vira fato).
   * impulso = impulso normal desse tick, N·s; materiais = [de a, de b] no ponto de contato.
   */
  | {
      readonly tick: number; readonly tipo: 'choque'; readonly a: number; readonly b: number;
      /** claude---(arcade-choque) N·s: com a força do choque arcade, o impulso que a batida pediria sem o teto (o VFX
       *  classifica por ele); ausente sem a regra (= impulso) */
      readonly impulsoLivre?: number;
      readonly impulso: number; readonly materiais: readonly [Material, Material];
    }
  // claude---(fatos-contato)
  /**
   * Opcional (OpcoesMundo.fatosContato): um por contato ativo (jn > 0), a cada N ticks; só saída, não muda o sim.
   * a e b = índices dos corpos (b = −1: o estádio); normal de b para a. forca = jn/dt, N. deslizamento = |v_t| no
   * ponto depois de resolvido, m/s. giroRelativo = (ω_a − ω_b)·normal, rad/s. materiais = [de a, de b]; no chão, plástico.
   * claude---(crista-normal) ponto = onde o impulso é aplicado (na ponta plana, o centro de pressão, centro + raio·t);
   * tocado = onde a superfície é tocada (a normal é a do chão ali). Sem esse conceito (bey × bey, roda, bola), tocado = ponto.
   */
  | {
      readonly tick: number; readonly tipo: 'contato'; readonly a: number; readonly b: number; readonly par: ParDeContato;
      readonly ponto: Vec3; readonly tocado: Vec3; readonly normal: Vec3; readonly forca: number; readonly deslizamento: number;
      readonly giroRelativo: number; readonly materiais: readonly [Material, Material];
    };
