// claude---(contratos-1b)
// O que o sim precisa saber do estádio além do chão: onde fica "fora" e onde estão as saídas.
// Vem do content (medido no mapa de altura); o sim só relata o fato 'saiu'.

import type { Material } from './bey-spec.ts';
import type { ParContato } from './materiais.ts';
import { hypot } from '../core/trig/index.ts'; // claude---(troca-trig)

export interface Saida {
  /** ângulo do meio da saída, rad (de +x para +z, em torno do centro do estádio) */
  readonly angulo: number;
  /** largura angular da saída, rad */
  readonly largura: number;
}

export interface Arena {
  /** o centro do bey passou deste raio horizontal: saiu do estádio, m */
  readonly raioFora: number;
  readonly saidas: readonly Saida[];
  // claude---(arena-contato) cada estádio tem a sua superfície: atrito e quique do bey contra ela
  /** coeficientes do contato do contorno com o estádio, pelo material do bey no ponto */
  readonly contato: Readonly<Record<Material, ParContato>>;
  /** claude---(calibrar-pontas) só com o toggle fisica.cristaSegura e estádio com crista: freia quem sai andando (crista-segura.ts) */
  readonly cristaSegura?: CristaSegura;
}

/** Índice da saída que contém o ângulo, ou null (passou por cima de uma parede). */
export function saidaNoAngulo(arena: Arena, angulo: number): number | null {
  for (let i = 0; i < arena.saidas.length; i++) {
    const s = arena.saidas[i] as Saida;
    let d = angulo - s.angulo;
    d -= 2 * Math.PI * Math.round(d / (2 * Math.PI));
    if (Math.abs(d) <= s.largura / 2) return i;
  }
  return null;
}

// claude---(sim-arena) a checagem que vira o fato 'saiu'
/** O centro (x, z) já passou do raio de fora? */
export const foraDaArena = (arena: Arena, x: number, z: number): boolean => hypot(x, z) > arena.raioFora; // claude---(troca-trig) trig própria

// claude---(calibrar-pontas) a crista que segura (o que faz: crista-segura.ts)
export interface CristaSegura {
  /** raio do pico da crista (fim da faixa), m */
  readonly raio: number;
  /** largura da faixa que freia (a subida de dentro da crista), m */
  readonly largura: number;
  /** velocidade radial (m/s) a partir da qual o bey passa a crista sem perder nada */
  readonly vPassa: number;
}

// claude---(pos-rodada) a mesa em volta do estádio e a opção de pós-rodada (o que fazer com quem sai); onde entram: mesa.ts
export interface Mesa {
  /** y do tampo, m (a base do estádio) */
  readonly altura: number;
  /** metade do lado em x e em z, m (retângulo centrado no estádio) */
  readonly meiaLargura: number;
  readonly meiaProfundidade: number;
  /** y do chão da sala, m */
  readonly alturaChao: number;
  /** dentro deste raio horizontal vale o chão do estádio, m */
  readonly raioEstadio: number;
  /** madeira × material do bey */
  readonly contato: Readonly<Record<Material, ParContato>>;
  /** claude---(calibrar-pontas) só com o toggle fisica.paradoSegue: quem para (sem giro ou tombado) segue simulado como quem sai */
  readonly paradoSegue?: true;
}

export interface PosRodada {
  readonly mesa: Mesa;
}
