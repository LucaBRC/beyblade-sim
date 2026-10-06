// claude---(impacto-arena)
// O que cada evento do VFX (vfx/evento.ts) pede ao look de impacto, no tempo do render. Puro: escreve no abalo, nas
// ondas e nas luzes (números de 0 a 1); a fachada (impacto.ts) passa isso para a câmera, as malhas e o Palco.
//   Choque bey × bey: TODO choque soca e treme, proporcional ao impulso; as luzes dos dois beys acendem.
//   Uma batida que o sim parte em 3 a 5 contatos (a rajada, direcoes/rajada.ts) vira UMA onda e UMA poça.
//   Médio: trem de 2 frentes curto e fraco e poça. Forte: 2 frentes, poça e clarão leve. Fortíssimo: 3 frentes, mais clarão.
//   Por que o médio também tem onda: na batalha com arcade, Storm Pegasus × Meteo L-Drago não passa de ~0,10 N·s (44
//   sementes varridas em 03-10-2026; o forte arcade é 0,124): só com forte+fortíssimo a onda quase nunca apareceria.
//   Para tirar: frentes[2] = 0.
// Parede (roda × estádio forte): 2 frentes menores, respiro de 0,35 s por bey (raspando, a roda bate várias vezes por segundo). Saída: 3 frentes largas e
// clarão.
// Sem faísca nenhuma (o dono odeia), sem brilho constante: tudo nasce de um evento e some em menos de 0,5 s.

import type { Evento } from '../vfx/evento.ts';
import { classificar } from '../vfx/niveis.ts';
import type { Limiares, LimiaresVfx, Nivel } from '../vfx/niveis.ts';
import { Rajada, chavePar } from '../vfx/direcoes/rajada.ts';
import { DT } from '../../../sim/mundo.ts';
import { Abalo, forcaDoImpulso } from './abalo.ts';
import { Ondas } from './ondas.ts';

/**
 * Limiares do impulso na batalha COM arcade (os do som, src/tools/visao/sfx/config.ts, medidos por impactos-arcade.ts):
 * os de data/vfx/impactos.ts são da física pura, e na batalha quase todo choque cairia em leve. ?limiares= troca.
 */
export const LIMIARES_ARCADE = { leve: 0.026, medio: 0.053, forte: 0.124, fortissimo: 0.162 } as const;

/** Por nível (toque … fortíssimo), em R (raio de saída do estádio): alcance da onda e da poça; frentes; clarão; pico. */
export const REACAO = {
  onda: [0, 0, 0.24, 0.3, 0.38], frentes: [0, 0, 2, 2, 3], picoOnda: [0, 0, 0.55, 0.7, 0.85],
  poca: [0, 0, 0.16, 0.24, 0.3], picoPoca: [0, 0, 0.3, 0.55, 0.7],
  clarao: [0, 0, 0, 0.14, 0.3],
  parede: { alcance: 0.22, pico: 0.45, soco: 0.35, tremor: 0.025, respiro: 0.35 },
  saida: { alcance: 0.55, pico: 0.7, clarao: 0.3, soco: 0.6, tremor: 0.05 },
} as const;

export interface Luzes {
  /** 0..1 por bey, decai em ~0,3 s (impacto.ts) */
  readonly bey: number[];
  /** a luz da poça: 0..1 e onde */
  impacto: number; x: number; y: number; z: number;
  /** clarão de tela pedido neste quadro (0..1) e o ponto dele; anime = quadro de mangá (flag) */
  clarao: number; anime: number;
}

export const novasLuzes = (): Luzes => ({ bey: [0, 0], impacto: 0, x: 0, y: 0, z: 0, clarao: 0, anime: 0 });

export class Reacao {
  readonly abalo: Abalo;
  readonly ondas = new Ondas();
  readonly luzes = novasLuzes();
  /** R do estádio, m (o alcance das ondas é proporcional) */
  R = 0.185;
  /** ?manga=1: quadro de mangá no fortíssimo, no máximo 1 por rodada */
  manga = false;
  private mangaUsado = false;
  private readonly rajada = new Rajada();
  private readonly ultimaParede = [-1, -1];
  private readonly lim: LimiaresVfx;
  /** limiares de onde sai a grandeza do impacto de teste (I: nucleo.ts, os de data/); null = os mesmos */
  private readonly limTeste: Limiares | null;

  constructor(lim: LimiaresVfx, limTeste: Limiares | null = null) { this.lim = lim; this.limTeste = limTeste; this.abalo = new Abalo(lim.impulsoBeyBey.forte); }

  /** O I sobe um nível por toque pelos limiares de data/; aqui o mesmo nível vira a grandeza na escala desta reação. */
  private grandeza(ev: Evento): number {
    if (ev.tipo !== 'teste' || !this.limTeste) return ev.magnitude;
    const l = this.lim.impulsoBeyBey;
    return [l.leve * 0.5, l.leve, l.medio, l.forte, l.fortissimo][classificar(ev.magnitude, this.limTeste)]!;
  }

  novaRodada(): void {
    this.abalo.limpar(); this.ondas.limpar(); this.rajada.limpar();
    this.ultimaParede.fill(-1); this.mangaUsado = false;
    this.luzes.bey.fill(0); this.luzes.impacto = 0; this.luzes.clarao = 0; this.luzes.anime = 0;
  }

  /** Um evento já no tempo do render. `piso`: altura do estádio em (x, z). */
  evento(ev: Evento, piso: (x: number, z: number) => number): void {
    const t = ev.tick * DT;
    if (ev.tipo === 'choque' || ev.tipo === 'teste') {
      const m = this.grandeza(ev), n = classificar(m, this.lim.impulsoBeyBey), f = Math.min(1, forcaDoImpulso(m, this.lim.impulsoBeyBey.forte));
      this.abalo.choque(m, n);
      for (const lado of [ev.a, ev.b]) if (lado >= 0 && lado < this.luzes.bey.length) this.luzes.bey[lado] = Math.max(this.luzes.bey[lado]!, 0.25 + 0.75 * f);
      if (n >= 2 && this.rajada.deixa(chavePar(ev.a, ev.b), t, n)) this.marcar(ev, n, piso(ev.x, ev.z));
    } else if (ev.tipo === 'saiu') {
      const s = REACAO.saida, y = piso(ev.x, ev.z);
      this.ondas.trem(ev.x, Math.max(y, ev.y), ev.z, s.alcance * this.R, 3, s.pico);
      this.abalo.pancada(s.soco, s.tremor);
      this.acender(ev.x, ev.y, ev.z, 1, s.clarao);
    } else if (ev.par === 'roda-chao' && classificar(ev.magnitude, this.lim.forcaEstadio) >= 3) {
      const p = REACAO.parede, lado = Math.max(0, ev.a);
      if (t - (this.ultimaParede[lado] ?? -1) <= p.respiro) return;
      this.ultimaParede[lado] = t;
      this.ondas.trem(ev.x, piso(ev.x, ev.z), ev.z, p.alcance * this.R, 2, p.pico);
      this.abalo.pancada(p.soco, p.tremor);
      if (lado < this.luzes.bey.length) this.luzes.bey[lado] = Math.max(this.luzes.bey[lado]!, 0.6);
    }
  }

  private marcar(ev: Evento, n: Nivel, y: number): void {
    const R = this.R;
    if (REACAO.frentes[n] > 0) this.ondas.trem(ev.x, y, ev.z, REACAO.onda[n] * R, REACAO.frentes[n], REACAO.picoOnda[n]);
    this.ondas.poca(ev.x, y, ev.z, REACAO.poca[n] * R, REACAO.picoPoca[n]);
    this.acender(ev.x, ev.y, ev.z, n / 4, REACAO.clarao[n]);
    if (n >= 4 && this.manga && !this.mangaUsado) { this.mangaUsado = true; this.luzes.anime = 1; }
  }

  private acender(x: number, y: number, z: number, luz: number, clarao: number): void {
    const l = this.luzes;
    if (luz >= l.impacto) { l.impacto = luz; l.x = x; l.y = y; l.z = z; }
    l.clarao = Math.max(l.clarao, clarao);
  }

  /** Fim da rodada: soco e tremor do fim, e o trem largo sob quem perdeu (`onde`). */
  fim(onde: { x: number; y: number; z: number } | null): void {
    this.abalo.fim();
    if (onde) this.ondas.trem(onde.x, onde.y, onde.z, REACAO.saida.alcance * this.R, 3, 0.5);
  }

  /** Decaimentos: abalo e luzes em tempo de parede; ondas no tempo do render. */
  passo(dtReal: number, dtRender: number): void {
    this.abalo.passo(dtReal);
    this.ondas.passo(dtRender);
    const k = Math.exp(-dtRender / 0.1); // ~0,3 s até sumir (3 constantes de tempo)
    for (let i = 0; i < this.luzes.bey.length; i++) this.luzes.bey[i]! *= k;
    this.luzes.impacto *= k;
  }

  /** O clarão e o mangá são pedidos de um quadro: quem consome zera. */
  tirarClarao(): { clarao: number; anime: number } {
    const r = { clarao: this.luzes.clarao, anime: this.luzes.anime };
    this.luzes.clarao = 0; this.luzes.anime = 0;
    return r;
  }
}
