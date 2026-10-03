// claude---(f2b-ligar)
// A mola de um par macio (borracha × ABS, borracha × zamak), uma vez por par: a rigidez é a mola linear com a
// penetração máxima de Hertz no choque de referência (macio.ts, rigidezImpacto; Johnson 1985, §11.4); o ζ é fixo
// (ZETA_MACIO): a mola só dá complacência, e a restituição do par vem do restituir.ts (desvio da spec F2b §5.2/§7,
// decidido pelo coordenador; o ζ tirado do e não acertava o e no passo de produção).
// O quique 1D e a bisseção em ζ (zetaDoQuique) ficam fora do caminho: modelo da mola sozinha, para medida.
// Só + − × ÷ e Math.sqrt; iterações fixas.

import type { DescricaoMacia } from './materiais.ts';
import { alvoMacio, ehMacio, impulsoNormalMacio, macioDoContato, rigidezImpacto } from './macio.ts';

/**
 * Teto do alvo de velocidade dos pontos macios, m/s (o maxContactPushSpeed do Box2D, types.c). O teto de 1 m/s dos
 * rígidos (CORRECAO_MAXIMA) corta a mola no choque de 2 m/s: no quique 1D (borracha × ABS, m = 12,5 g), com 1 m/s o
 * e cai de 0,39–0,51 para 0,35–0,39 e o δ máximo sobe de 1,21 para 1,50 mm; com 3 m/s é igual a sem teto de 0,5 a 2 m/s.
 */
export const TETO_MACIO = 3;

/**
 * ζ da mola macia: superamortecido, o contactDampingRatio padrão do Box2D v3.1.1 (types.c). Medido: é o que menos
 * quica sozinho (e 0,011–0,017 contra 0,14–0,15 com ζ = 1) e o único que não empurra depois do salto da restituição
 * (com ζ = 1 e e = 0,1, o e sai +20% a 12,5 g quando o ponto já penetra no 1º tick).
 */
export const ZETA_MACIO = 10;

/** a mola do par: rigidez (N/m) e amortecimento relativo pedido ao soft step */
export interface Mola {
  readonly rigidez: number;
  readonly zeta: number;
}

/** passadas do laço (impulsos.ts); em 1D o ponto fixo já sai na 1ª (o −escalaImpulso·jn), mas repete o laço */
const PASSADAS = 4;
/** fases da folga no tick de entrada, (j + 0,5)/FASES do avanço de um tick: o e do par é a média */
const FASES = 8;
const ITERACOES_ZETA = 60;
const ZETA_MAXIMO = 10;
const TICKS_MAXIMOS = 2000;

/**
 * Quique 1D de massa m a v contra um apoio fixo, com mola k e ζ, no passo dt, começando com folga fase·v·dt.
 * Devolve a restituição (v de saída / v de entrada) e a penetração máxima. NaN se não sai em TICKS_MAXIMOS.
 */
export function quique1D(k: number, zeta: number, m: number, v: number, dt: number, fase: number): { e: number; deltaMaximo: number } {
  let prof = -fase * v * dt, vn = -v, deltaMaximo = 0, entrou = false;
  for (let t = 0; t < TICKS_MAXIMOS; t++) {
    if (prof >= 0) {
      const mac = macioDoContato(k, zeta, m, dt), alvo = alvoMacio(prof, mac, TETO_MACIO);
      let jn = 0;
      for (let i = 0; i < PASSADAS; i++) {
        const novo = impulsoNormalMacio(jn, m, vn, alvo, mac);
        vn += (novo - jn) / m;
        jn = novo;
      }
    }
    prof -= vn * dt;
    if (prof > 0) entrou = true;
    if (prof > deltaMaximo) deltaMaximo = prof;
    if (entrou && prof < 0 && vn > 0) return { e: vn / v, deltaMaximo };
  }
  return { e: NaN, deltaMaximo };
}

function restituicaoMedia(k: number, zeta: number, m: number, v: number, dt: number): number {
  let s = 0;
  for (let j = 0; j < FASES; j++) s += quique1D(k, zeta, m, v, dt, (j + 0.5) / FASES).e;
  return s / FASES;
}

/**
 * ζ em [0, ZETA_MAXIMO] com a restituição média do quique igual a e (o e cai com ζ). Se nem ζ = 0 chega a e (o
 * amortecimento numérico do Euler implícito já tira mais), 0; se nem o máximo baixa até e, o máximo.
 */
export function zetaDoQuique(e: number, k: number, m: number, v: number, dt: number): number {
  if (restituicaoMedia(k, 0, m, v, dt) <= e) return 0;
  if (restituicaoMedia(k, ZETA_MAXIMO, m, v, dt) >= e) return ZETA_MAXIMO;
  let lo = 0, hi = ZETA_MAXIMO;
  for (let i = 0; i < ITERACOES_ZETA; i++) {
    const meio = 0.5 * (lo + hi);
    if (restituicaoMedia(k, meio, m, v, dt) > e) lo = meio;
    else hi = meio;
  }
  return 0.5 * (lo + hi);
}

const cache = new WeakMap<DescricaoMacia, { readonly dt: number; readonly mola: Mola | undefined }>();

/**
 * A mola do par no passo dt (guardada por descrição): rigidez de Hertz e ZETA_MACIO. Par rígido demais para o
 * passo com a massa de referência (raiz(k/m)·dt >= pi/2): undefined, e o contato cai para rígido (spec F2b §2).
 */
export function molaDe(d: DescricaoMacia, dt: number): Mola | undefined {
  const guardado = cache.get(d);
  if (guardado && guardado.dt === dt) return guardado.mola;
  const rigidez = rigidezImpacto(d.massa, d.velocidade, d.moduloEfetivo, d.raio);
  const mola = ehMacio(rigidez, d.massa, dt) ? { rigidez, zeta: ZETA_MACIO } : undefined;
  cache.set(d, { dt, mola });
  return mola;
}
