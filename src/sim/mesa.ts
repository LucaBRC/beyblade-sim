// claude---(pos-rodada)
// A mesa em volta do estádio e a opção de pós-rodada (contrato; o content compila de data/fisica.ts). Só a batalha liga:
// a bancada, a calibração, a fidelidade e os replays rodam sem, e então nada daqui entra no passo nem no hash.
// - Chão: dentro de `raioEstadio` o chão do estádio (os mesmos bits); fora, o tampo plano (y = altura) no retângulo
//   centrado no estádio e, fora dele, o chão da sala (y = alturaChao). A borda é um degrau no campo de altura: um bey
//   caído logo abaixo dela veria o tampo como penetração (limite conhecido; quem cai sai com velocidade para fora).
// - Contato: na mesa (r > raioEstadio, tampo ou chão), a ponta e o contorno usam o par madeira × material do bey.
// - Pós-rodada: o corpo que passa do raio de fora emite 'saiu' uma vez e continua ativo; dorme quando assenta.
import { UP } from '../core/vec3.ts';
import type { Material } from './bey-spec.ts';
import type { Chao } from './chao.ts';
import { amostrarChao } from './chao.ts';
import { paredeDoChao } from './chao-lab.ts';
import type { ParContato } from './materiais.ts';
import type { ContatoImpulso } from './impulsos.ts';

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
}

export interface PosRodada {
  readonly mesa: Mesa;
}

/** Depois de sair, o corpo dorme ao assentar: com contato, |v| e |ω| abaixo destes (m/s, rad/s). */
export const V_REPOUSO = 0.02;
export const W_REPOUSO = 2;
/**
 * 1/s: depois de sair, apoiado (ponta ou contorno no chão), v e L caem a esta taxa. O modelo rígido não tem resistência
 * ao rolamento: sem isto, o bey deitado rola na borda como roda (ou como o disco de Euler) por dezenas de segundos.
 * Design, só no corpo já fora (o resultado já saiu); a 3/s, 0,5 m/s vira 2 cm/s em ~1 s.
 */
export const AMORTECIMENTO_FORA = 3;
/** Teto: tantos ticks depois da saída, o corpo dorme de qualquer jeito (30 s a 2 kHz; para em tempo finito). */
export const TETO_FORA = 60000;

export const naMesa = (mesa: Mesa, x: number, z: number): boolean => x * x + z * z > mesa.raioEstadio * mesa.raioEstadio;

const alturaFora = (mesa: Mesa, x: number, z: number): number =>
  Math.abs(x) <= mesa.meiaLargura && Math.abs(z) <= mesa.meiaProfundidade ? mesa.altura : mesa.alturaChao;

/** O chão do estádio com a mesa e o chão da sala em volta. Só para chão sem parede analítica (o BB-10, em grade). */
export function chaoComMesa(dentro: Chao, mesa: Mesa): Chao {
  if (paredeDoChao(dentro)) throw new Error('mesa: o chão de laboratório tem parede analítica; a mesa é só para o estádio em grade');
  return {
    altura: (x, z) => (naMesa(mesa, x, z) ? alturaFora(mesa, x, z) : dentro.altura(x, z)),
    normal: (x, z) => (naMesa(mesa, x, z) ? UP : dentro.normal(x, z)),
    alturaENormal(x, z, s) {
      if (!naMesa(mesa, x, z)) { amostrarChao(dentro, x, z, s); return; }
      s.altura = alturaFora(mesa, x, z); s.nx = UP.x; s.ny = UP.y; s.nz = UP.z;
    },
  };
}

/** O contato com o par da madeira no lugar do par do estádio (atrito e restituição; sem escoamento). */
export function naMadeira(k: ContatoImpulso, par: ParContato): ContatoImpulso {
  const { escoamento: _, ...resto } = k;
  return { ...resto, atrito: par.atrito, restituicao: par.restituicao };
}

/** Números que entram no hash: vazio sem a opção (os hashes de hoje não mudam). */
export function numerosPosRodada(p: PosRodada | null, fora: ReadonlyMap<number, number>): number[] {
  if (!p) return [];
  const { mesa } = p, n: number[] = [mesa.altura, mesa.meiaLargura, mesa.meiaProfundidade, mesa.alturaChao, mesa.raioEstadio];
  for (const mat of ['metal', 'plastico', 'borracha'] as const) n.push(mesa.contato[mat].atrito, mesa.contato[mat].restituicao);
  for (const [corpo, tick] of [...fora].sort((a, b) => a[0] - b[0])) n.push(corpo, tick);
  return n;
}
