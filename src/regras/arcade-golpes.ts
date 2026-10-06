// claude---(controles-manuais)
// Os golpes manuais do modo Arcade (Investida, Bloqueio, Desvio; inspirados no beyblade-arena, acervo/planos/
// inspiracao-arena-duracao-jogo.md §3), no lado do sim: uma janela por corpo, aberta pelo ComandoGolpe, com multiplicadores
// que as regras do passo leem. Sem golpe, nada: o estado fica vazio e não entra no hash (os replays de antes não mudam).
// - ataque × defesa: no dano extra do choque e na perda física da batida (arcade-jogo.ts, arcade-contatos.ts);
// - atrito: o limite do atrito de translação da ponta (tracionarPonta); giroPonta: a perda de giro da ponta;
// - coice: depois do solver, o Δv horizontal que o choque deu ao corpo é multiplicado (o bey "planta"; o outro lado sente o choque inteiro);
// - devolve: o dano que o corpo absorveu (antes da defesa do golpe) volta ao agressor, × perfeitoMult nos primeiros ticks;
// - o Δv do impulso (estocada, fuga) e o custo de giro são do ComandoImpulso do mesmo tick (comando-impulso.ts).
import { v } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { ComandoGolpe, NomeGolpe } from '../sim/comandos.ts';
import type { Corpo } from '../sim/corpo.ts';
import type { RegrasArcade } from './arcade.ts';
import { numerosCoice } from './arcade-coice.ts'; // claude---(coice-base)

export const NOMES_GOLPE: readonly NomeGolpe[] = ['investida', 'bloqueio', 'desvio'];

export interface JanelaGolpe extends Omit<ComandoGolpe, 'tick' | 'tipo' | 'corpo' | 'duracao'> {
  readonly inicio: number;
  /** primeiro tick sem a janela */
  readonly fim: number;
  /** o corpo já teve choque dentro da janela (para o `ateContato`) */
  tocou: boolean;
}

export interface EstadoGolpes {
  readonly janelas: (JanelaGolpe | null)[];
  /** algum golpe já entrou: só então o estado vai no hash */
  usou: boolean;
  /** velocidades logo antes do solver, enquanto há janela (para o coice e a parcela de agressor); fora do hash */
  readonly antes: (Vec3 | null)[];
  /** claude---(coice-base) por par (i·n + j): 0 = armado; k > 0 = desarmado há k − 1 passos sem impulso (arcade-coice.ts); só mexe com `coiceBase` > 1 */
  readonly bloqueio: number[];
}

export const novoEstadoGolpes = (n: number): EstadoGolpes => (
  {
    janelas: new Array<JanelaGolpe | null>(n).fill(null), usou: false, antes: new Array<Vec3 | null>(n).fill(null),
    bloqueio: new Array<number>(n * n).fill(0) // claude---(coice-base)
  }
);

/** Os fatores de um corpo num tick; tudo 1 (e devolve 0) sem janela. */
// claude---(golpes-patch) teto
export interface FatoresGolpe {
  readonly ataque: number; readonly defesa: number; readonly coice: number; readonly atrito: number; readonly giroPonta: number; readonly devolve: number;
  readonly teto: number
}
export const NEUTRO: FatoresGolpe = { ataque: 1, defesa: 1, coice: 1, atrito: 1, giroPonta: 1, devolve: 0, teto: 1 };

const finito = (x: number): boolean => Number.isFinite(x) && x > 0;

/** Recusa o golpe malformado na hora de enfileirar. Só vale no modo Arcade (com o dano ligado). */
export function validarGolpe(c: ComandoGolpe, r: RegrasArcade): void {
  if (r.danoEscala === null) throw new Error('golpe fora do modo Arcade (as regras não têm dano)');
  if (!NOMES_GOLPE.includes(c.golpe)) throw new Error(`golpe '${c.golpe}' desconhecido`);
  if (!Number.isInteger(c.duracao) || c.duracao < 1) throw new Error(`duracao ${c.duracao}: tem de ser um inteiro ≥ 1 (ticks)`);
  for (const k of ['ataque', 'defesa', 'coice', 'atrito', 'giroPonta'] as const) if (!finito(c[k])) throw new Error(`${k} ${c[k]}: tem de ser > 0 e finito`);
  // claude---(golpes-patch)
  if (c.teto !== undefined && !(c.teto >= 1 && Number.isFinite(c.teto))) throw new Error(`teto ${c.teto}: tem de ser ≥ 1 e finito (ou ausente)`);
  if (
    !(c.devolve >= 0 && Number.isFinite(c.devolve)) || !(c.perfeitoMult >= 1 && Number.isFinite(c.perfeitoMult)) || !(
      c.perfeitoTicks >= 0 && Number.isFinite(c.perfeitoTicks)
    )
  ) {
    throw new Error('devolve ≥ 0, perfeitoMult ≥ 1 e perfeitoTicks ≥ 0, todos finitos');
  }
}

/** Abre a janela no tick do comando (substitui a que houver: um golpe por vez). */
export function iniciarGolpe(g: EstadoGolpes, c: ComandoGolpe, tick: number): void {
  g.janelas[c.corpo] = {
    golpe: c.golpe, ataque: c.ataque, defesa: c.defesa, coice: c.coice, atrito: c.atrito, giroPonta: c.giroPonta, devolve: c.devolve,
    // claude---(golpes-patch)
    perfeitoTicks: c.perfeitoTicks, perfeitoMult: c.perfeitoMult, ateContato: c.ateContato, ...(c.teto !== undefined && c.teto !== 1 ? { teto: c.teto } : {}),
    inicio: tick,
    fim: tick + c.duracao, tocou: false,
  };
  g.usou = true;
}

/** Os fatores do corpo i no tick (a janela vale de `inicio` até antes de `fim`). */
export function fatoresDe(g: EstadoGolpes, i: number, tick: number): FatoresGolpe {
  const j = g.janelas[i];
  if (!j || tick < j.inicio || tick >= j.fim) return NEUTRO;
  const perfeito = tick - j.inicio < j.perfeitoTicks ? j.perfeitoMult : 1;
  // claude---(golpes-patch)
  return { ataque: j.ataque, defesa: j.defesa, coice: j.coice, atrito: j.atrito, giroPonta: j.giroPonta, devolve: j.devolve * perfeito, teto: j.teto ?? 1 };
}

/** O golpe com janela aberta no corpo i neste tick, ou null (para o game e o HUD). */
export function golpeAtivo(g: EstadoGolpes, i: number, tick: number): NomeGolpe | null {
  const j = g.janelas[i];
  return j && tick >= j.inicio && tick < j.fim ? j.golpe : null;
}

/** Antes do solver: fecha as janelas vencidas e guarda a velocidade de quem tem janela (barato: sem golpe, nada). */
export function prepararGolpes(g: EstadoGolpes, corpos: readonly Corpo[], tick: number): void {
  if (!g.usou) return;
  corpos.forEach((_c, i) => {
    const j = g.janelas[i];
    if (j && tick >= j.fim) g.janelas[i] = null;
    g.antes[i] = null;
  });
  if (g.janelas.every((j) => j === null)) return;
  corpos.forEach((c, i) => { g.antes[i] = c.v; });
}

/** Depois do solver: o Δv horizontal do passo × coice (a vertical e o resto da física ficam). */
export function aplicarCoice(g: EstadoGolpes, c: Corpo, i: number, coice: number): void {
  const a = g.antes[i];
  if (coice === 1 || !a) return;
  c.v = v(a.x + coice * (c.v.x - a.x), c.v.y, a.z + coice * (c.v.z - a.z));
}

/** Parcela de agressor do corpo i contra j, 0 a 1: quanto ele vinha para cima do outro (a velocidade de aproximação de cada um
 * ao longo da linha dos centros, antes do solver). 0,5 se nenhum se aproximava. */
export function parcelaAgressor(g: EstadoGolpes, corpos: readonly Corpo[], i: number, j: number): number {
  const a = g.antes[i], b = g.antes[j];
  if (!a || !b) return 0.5;
  const pi = corpos[i] as Corpo, pj = corpos[j] as Corpo;
  const dx = pj.p.x - pi.p.x, dz = pj.p.z - pi.p.z, d = Math.sqrt(dx * dx + dz * dz);
  if (d === 0) return 0.5;
  const ci = Math.max(0, (a.x * dx + a.z * dz) / d), cj = Math.max(0, -(b.x * dx + b.z * dz) / d);
  return ci + cj > 1e-9 ? ci / (ci + cj) : 0.5;
}

/** O que entra no hash: vazio até o 1º golpe; depois, por corpo, a janela (golpe, início, fim, tocou, ataque, defesa) ou −1. */
export function numerosGolpes(g: EstadoGolpes): number[] {
  if (!g.usou) return numerosCoice(g.bloqueio); // claude---(coice-base) vazio com todos os pares armados (a coiceBase desligada)
  // claude---(golpes-patch) o teto só entra quando ≠ 1 (marcado com −5): os hashes de antes não mudam
  const janelas = g.janelas.flatMap(
    (j) => j ? [
      NOMES_GOLPE.indexOf(j.golpe), j.inicio, j.fim, j.tocou ? 1 : 0, j.ataque, j.defesa, ...(j.teto !== undefined && j.teto !== 1 ? [-5, j.teto] : []),
      ...camposDoGolpe(j)
    ] : [-1]
  );
  return [...janelas, ...numerosCoice(g.bloqueio)]; // claude---(coice-base) −22 e o estado dos pares, só depois do 1º disparo
}

/** claude---(hash-golpes) os 7 campos que ficavam fora do hash (coice, atrito, giroPonta, devolve, perfeitoTicks, perfeitoMult, ateContato):
 * marcados com −6, só quando algum difere do neutro de uma janela "sem efeito" (1, 1, 1, 0, 0, 1, falso); o neutro não muda o hash. */
function camposDoGolpe(j: JanelaGolpe): number[] {
  if (j.coice === 1 && j.atrito === 1 && j.giroPonta === 1 && j.devolve === 0 && j.perfeitoTicks === 0 && j.perfeitoMult === 1 && !j.ateContato) return [];
  return [-6, j.coice, j.atrito, j.giroPonta, j.devolve, j.perfeitoTicks, j.perfeitoMult, j.ateContato ? 1 : 0];
}
