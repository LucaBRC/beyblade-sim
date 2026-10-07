// claude---(atributos-v4)
// T1 do Atributos v4, o choque dinâmico (spec rascunhos/relatorios/balanceamento-v4.md §3.1; só com arcade.atributos.modelo = 2). Lei de jogo, não a
// restituição do sim: no sim o impulso livre do choque vem do giro, e hoje o teto fixo de 45 N dá ~23 mN·s em QUALQUER velocidade (expoente 0,09, §1.1).
// O teto passa a ser por impacto e a crescer com o peso dos dois e com a velocidade de aproximação, na forma de J = μ_red·(1 + e)·v_rel:
//   F = clamp(fRef · (μ_red/μRef) · (v_ap/vRef), fRef, fMax)   se v_ap ≥ vmin (= vRef: sem degrau); senão fRef (o de hoje)
//   abertura (1º choque do par ou t < aberturaS):  F ← min(F, fAbertura)
//   golpe (tetoGolpe > 1):                         F ← max(F, fRef·tetoGolpe)   (o golpe garante a força de hoje; não multiplica duas vezes)
// O que se guarda é a força natural (com a abertura, sem o golpe): a moagem não fura a abertura nem herda a Investida.
// A abertura do par é naAbertura (o primeiroPar do estado, marcado no 1º disparo confirmado). O v_ap vem do c.v no parBeys (crítica independente, A).
// "Impacto novo" é a definição do arcade-coice.ts (o par armado em coiceTrava). O F candidato vale como teto no tick; só fica guardado no estado do par
// quando, depois do solver, o disparo do par é confirmado (confirmarForca). Desarmado (a moagem), vale o F guardado até o par rearmar; sem F guardado, fRef.
// Só + − × ÷ e sqrt (regra 7).
import type { Vec3 } from '../core/vec3.ts';

/** Os números do T1 (as chaves arcade.v4.choque.*). */
export interface ParamsChoqueV4 {
  /** N: a força de hoje; também o piso (nenhum choque fica mais fraco que hoje) */
  readonly fRef: number;
  /** kg: μ_red de referência (o p50 da medida A no v3, 21,9 g, cfdef915; congelado) */
  readonly muRef: number;
  /** m/s: a aproximação de referência (o p50 da medida A no v3, 0,252 m/s, cfdef915; congelado) */
  readonly vRef: number;
  /** m/s: abaixo disto não há impacto (= vRef: sem degrau na força) */
  readonly vmin: number;
  /** N: o teto do choque natural */
  readonly fMax: number;
  /** N: o teto no 1º choque do par e antes de aberturaS */
  readonly fAbertura: number;
  /** s: a janela do começo da rodada em que todo choque fica em fAbertura (0 = só o 1º choque de cada par) */
  readonly aberturaS: number;
  /**
   * claude---(atributos-v4) 0/1: com 1, o F do T1 vale só no 1º tick do impacto e a moagem volta ao fRef (a proposta da Lâmina; Crivo, 07-10: chave
   * medida, não padrão às cegas). 0 = a moagem segue com o F guardado até o par rearmar
   */
  readonly soPrimeiroTick: number;
  /**
   * claude---(atributos-v4) 0/1, o piso proporcional (spec §3.1b; Crivo, 07-10): com 1, F = clamp(lei, fMin, fMax), sem o clamp em fRef, e a lei vale
   * também onde hoje o T1 cai no fRef (o par armado com v_ap < vmin e o desarmado sem F guardado). O vmin e o disparo não mudam. 0 = o T1 de hoje
   */
  readonly piso: number;
  /** claude---(atributos-v4) N: o mínimo de segurança do piso (só vale com piso = 1); sai da penetração medida, nunca da M2 */
  readonly fMin: number;
}

/**
 * Os valores da spec (§3.1); a varredura muda fMax e aberturaS pelas chaves. muRef e vRef (= vmin, sem degrau) são as medianas da medida A no v3
 * (docs/medidas/choque-v4/v3.md, carimbo cfdef915): CONGELADOS, nunca recalibrados com rodadas do v4 (seria ajustar a lei ao resultado).
 */
export const PADRAO_CHOQUE_V4: ParamsChoqueV4 = {
  fRef: 45, muRef: 0.0219, vRef: 0.252, vmin: 0.252, fMax: 125, fAbertura: 45, aberturaS: 0, soPrimeiroTick: 0,
  piso: 0, fMin: 40, // claude---(atributos-v4) o piso desligado; 40 N é o 1º candidato (o piso histórico do arcade.choque.forca)
};

/**
 * Por par (i·n + j): o F guardado (0 = nenhum) e se o par já teve o 1º impacto confirmado (0/1; a abertura vale enquanto é 0). O `primeiroPar` não
 * rearma (o coiceTrava rearma, por isso não serve; o choqueFeito saiu com a opcoes-j). Entram no hash com −24 quando algum é ≠ 0.
 */
export interface EstadoChoqueV4 {
  readonly forcaPar: number[]; readonly primeiroPar: number[];
  /** fora do hash, reescritos a cada parBeys: a força natural e o v_ap (m/s) do par neste tick (confirmarForca lê a força) */
  readonly doTick: number[]; readonly vApTick: number[];
}
export const novoEstadoChoqueV4 = (n: number): EstadoChoqueV4 => ({
  forcaPar: new Array<number>(n * n).fill(0), primeiroPar: new Array<number>(n * n).fill(0),
  doTick: new Array<number>(n * n).fill(0), vApTick: new Array<number>(n * n).fill(0),
});

/** A abertura do par: o 1º impacto dele ainda não foi confirmado, ou t (s) < aberturaS. */
export const naAbertura = (p: ParamsChoqueV4, e: EstadoChoqueV4, chave: number, t: number): boolean => e.primeiroPar[chave] === 0 || t < p.aberturaS;

/** m/s: a velocidade com que os centros se aproximam na horizontal (> 0 = se aproximando); 0 com os centros juntos. */
export function vAproximacao(vi: Vec3, vj: Vec3, pi: Vec3, pj: Vec3): number {
  const dx = pj.x - pi.x, dz = pj.z - pi.z, d = Math.sqrt(dx * dx + dz * dz);
  return d === 0 ? 0 : ((vi.x - vj.x) * dx + (vi.z - vj.z) * dz) / d;
}

/** N: a força que o impacto pediria (antes da abertura e do golpe). */
export function forcaCandidata(p: ParamsChoqueV4, mi: number, mj: number, vAp: number): number {
  const piso = p.piso >= 0.5; // claude---(atributos-v4) o piso proporcional: a lei em qualquer v_ap, presa em [fMin, fMax]
  if (vAp < p.vmin && !piso) return p.fRef;
  const f = (p.fRef * ((mi * mj) / (mi + mj) / p.muRef) * vAp) / p.vRef, baixo = piso ? p.fMin : p.fRef;
  return f < baixo ? baixo : f > p.fMax ? p.fMax : f;
}

/**
 * N: a força NATURAL do par neste tick, já com a abertura e sem o golpe (é o que confirmarForca guarda: a moagem não herda o golpe nem fura a
 * abertura). `armado`: o par está armado (impacto novo possível). `candidata`: forcaCandidata deste tick. `abertura`: 1º choque do par ou t < aberturaS.
 */
export function forcaNatural(p: ParamsChoqueV4, e: EstadoChoqueV4, chave: number, armado: boolean, candidata: number, abertura: boolean): number {
  const guardada = e.forcaPar[chave] as number;
  // claude---(atributos-v4) soPrimeiroTick: desarmado (a moagem) volta ao fRef, sem o F guardado. Piso: desarmado sem F guardado (o choque lento que
  // não disparou, o contato encostado) segue a lei do tick, sem guardar (§3.1b; a trava desarma em qualquer toque, arcade-coice.ts)
  const so = p.soPrimeiroTick >= 0.5, f = armado ? candidata : guardada > 0 && !so ? guardada : p.piso >= 0.5 && !so ? candidata : p.fRef;
  return abertura && f > p.fAbertura ? p.fAbertura : f;
}

/** N: o teto do tick = a força natural com o golpe por cima (`tetoGolpe`: o maior teto das janelas de golpe do par; 1 sem golpe). */
export function comGolpe(p: ParamsChoqueV4, natural: number, tetoGolpe: number): number {
  const golpe = p.fRef * tetoGolpe;
  return tetoGolpe > 1 && golpe > natural ? golpe : natural;
}

/** Depois do solver: guarda a força NATURAL do par (forcaNatural, nunca a com golpe) só se o disparo foi confirmado neste tick (jn > 0 e aproximação ≥ vmin,
 * arcade-coice.ts). Ordem no passo: disparosCoice → confirmarForca → rearmar. */
export function confirmarForca(e: EstadoChoqueV4, chave: number, forca: number, disparou: boolean): void {
  if (!disparou) return;
  e.forcaPar[chave] = forca;
  e.primeiroPar[chave] = 1; // a abertura do par acabou (crítica independente, B)
}

/** Depois do solver: os pares que voltaram a armar (coiceTrava = 0) perdem o F guardado (o primeiroPar fica). */
export function rearmar(e: EstadoChoqueV4, coiceTrava: readonly number[]): void {
  for (let k = 0; k < e.forcaPar.length; k++) if (coiceTrava[k] === 0) e.forcaPar[k] = 0;
}

/** O estado no hash: vazio sem nada guardado (o hash de antes); senão −24, os F e os primeiroPar. Vai em numerosEstadoArcade fora do bloco do dano. */
export const numerosChoqueV4 = (e: EstadoChoqueV4): number[] => (
  e.forcaPar.some((f) => f !== 0) || e.primeiroPar.some((f) => f !== 0) ? [-24, ...e.forcaPar, ...e.primeiroPar] : []
);
