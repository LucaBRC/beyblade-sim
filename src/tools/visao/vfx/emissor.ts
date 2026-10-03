// claude---(vfx)
// Do evento ao efeito: escolhe o nível pelos limiares medidos e a receita pelo par de materiais.
//   metal × metal = faíscas · borracha = nuvem e anel · plástico/estádio = raspão e poeira contínuos
//   ring-out = clarão. Puro (sem three): devolve também os sinais de tela (hitstop, tremor, clarão, anime).

import { criarPrng } from '../../../core/prng.ts';
import { rotate } from '../../../core/quat.ts';
import { v } from '../../../core/vec3.ts';
import type { Evento } from './evento.ts';
import { classificar } from './niveis.ts';
import type { LimiaresVfx, Nivel } from './niveis.ts';
import { CLASSE, NIVEL, POEIRA, classeDe } from './parametros.ts';
import { LOOKS, rgb } from './looks.ts';
import type { Look } from './looks.ts';
import { novoMolde } from './pool.ts';
import type { Alvo, Camadas } from './receitas.ts';
import { alea, aneis, contar, faiscas, flash, fumacas, risco } from './receitas.ts';

/** O que o evento pede à tela; o maior de cada campo ganha entre os eventos do quadro. */
/** (lx, ly, lz) = onde foi o impacto mais forte do quadro; `peso` é a força dele (0..1) */
export interface Sinais { hitstop: number; tremor: number; clarao: number; anime: number; luz: number; peso: number; lx: number; ly: number; lz: number }
export const novosSinais = (): Sinais => ({ hitstop: 0, tremor: 0, clarao: 0, anime: 0, luz: 0, peso: 0, lx: 0, ly: 0, lz: 0 });
export function limparSinais(s: Sinais): void { s.hitstop = s.tremor = s.clarao = s.anime = s.luz = s.peso = 0; }

export class Emissor {
  readonly alvo: Alvo;
  private readonly lim: LimiaresVfx;
  /** s de sim entre dois fatos `contato` (cada × DT) */
  private readonly dtContato: number;
  private poeira = 0;
  private readonly restoRastro = [0, 0];

  constructor(camadas: Camadas, lim: LimiaresVfx, cores: readonly number[], dtContato: number, semente = 11) {
    this.alvo = { camadas, look: LOOKS[0] as Look, emissao: 1, cores: cores.map(rgb), prng: criarPrng(semente), molde: novoMolde() };
    this.lim = lim;
    this.dtContato = dtContato;
  }

  processar(ev: Evento, s: Sinais): void {
    if (ev.tipo === 'choque' || ev.tipo === 'teste') this.impacto(ev, classificar(ev.magnitude, this.lim.impulsoBeyBey), s);
    else if (ev.tipo === 'saiu') this.ringOut(ev, s);
    else if (ev.par === 'bey-bey') this.atrito(ev);
    else this.estadio(ev, s);
  }

  // claude---(vfx-gemini)
  /** Choque bey × bey: a receita do par de materiais na escala do nível. */
  impacto(ev: Evento, nivel: Nivel, s: Sinais): void {
    const a = this.alvo, L = a.look, p = NIVEL[nivel]!, c = CLASSE[classeDe(ev.materiais)];
    const corBase: readonly [number, number, number] = [p.corFaisca[0] * c.corFaisca[0], p.corFaisca[1] * c.corFaisca[1], p.corFaisca[2] * c.corFaisca[2]];
    faiscas(a, ev, contar(a, p.faiscas * c.faiscas * L.faiscas), p.velocidade * L.velocidade, p.vida * c.vidaFaisca, p.comprimento * c.compFaisca, false, corBase);
    if (p.flash > 0) flash(a, ev, p.flash * c.flash * L.flash, 0.06 + 0.02 * nivel, 1);
    if (p.aneis > 0) aneis(a, ev, Math.max(1, Math.round(p.aneis * c.aneis)), p.anelRaio * (0.7 + 0.3 * L.anel), L.anel);
    fumacas(a, ev, contar(a, p.fumaca * c.fumaca * L.fumaca), p.fumacaTam, 0.55);
    this.sinais(ev, s, p.hitstop, p.tremor * L.tremor, p.clarao * L.clarao, nivel === 4 && L.anime, nivel / 4);
  }

  // claude---(vfx-gemini)
  /** Saiu do estádio: o clarão, com a cor do bey que saiu. */
  private ringOut(ev: Evento, s: Sinais): void {
    const a = this.alvo, L = a.look, cor = NIVEL[4]!.corFaisca; // Usa cor do nível fortíssimo
    faiscas(a, ev, contar(a, 260 * L.faiscas), 0.9 * L.velocidade, 0.4, 0.008, true, cor);
    flash(a, ev, 0.028 * L.flash, 0.16, 1.2);
    aneis(a, ev, 2, 0.07, L.anel);
    fumacas(a, ev, contar(a, 10), 0.006, 0.6);
    this.sinais(ev, s, 0.07, 0.003 * L.tremor, L.clarao, L.anime, 1);
  }

  // claude---(vfx-gemini)
  /** Metal × metal em contato que continua: faíscas de atrito enquanto desliza. */
  private atrito(ev: Evento): void {
    if (ev.materiais[0] !== 'metal' || ev.materiais[1] !== 'metal' || ev.deslizamento < this.lim.deslizamentoMinimo) return;
    const a = this.alvo, p = NIVEL[classificar(ev.magnitude, this.lim.impulsoBeyBey)]!;
    faiscas(a, ev, contar(a, p.faiscas * 0.12 * a.look.faiscas), p.velocidade * 0.7 * a.look.velocidade, p.vida * 0.7, p.comprimento * 0.8, false, p.corFaisca);
  }

  // claude---(vfx-gemini)
  /** Ponta ou roda no estádio: poeira contínua enquanto desliza; batida forte (roda) ganha faíscas e tremor. */
  private estadio(ev: Evento, s: Sinais): void {
    const a = this.alvo, nivel = classificar(ev.magnitude, this.lim.forcaEstadio), min = this.lim.deslizamentoMinimo;
    const desliza = ev.deslizamento >= min;
    if (!desliza && nivel < 3) return; // sem deslizar, só a batida forte (>= p97) vira efeito: o apoio em repouso não
    this.poeira += POEIRA[nivel]! * (desliza ? Math.min(2, ev.deslizamento / min) : 0.5) * this.dtContato * a.look.fumaca * a.emissao;
    const n = Math.floor(this.poeira);
    this.poeira -= n;
    const borracha = ev.materiais[0] === 'borracha';
    fumacas(a, ev, n, 0.0015 + 0.0007 * nivel, borracha ? 0.28 : 0.75);
    if (ev.materiais[0] === 'metal' && nivel >= 2) {
      const p = NIVEL[nivel]!;
      faiscas(a, ev, contar(a, p.faiscas * 0.15 * a.look.faiscas), p.velocidade * 0.6 * a.look.velocidade, p.vida * 0.6, p.comprimento * 0.7, false, p.corFaisca);
    }
    if (nivel >= 3) s.tremor = Math.max(s.tremor, 0.0004 * (nivel - 2) * a.look.tremor);
  }

  private sinais(ev: Evento, s: Sinais, hitstop: number, tremor: number, clarao: number, anime: boolean, luz: number): void {
    s.hitstop = Math.max(s.hitstop, hitstop);
    s.tremor = Math.max(s.tremor, tremor);
    s.clarao = Math.max(s.clarao, clarao);
    if (anime) s.anime = 1;
    s.luz = Math.max(s.luz, luz * this.alvo.look.luzes);
    if (luz + 0.01 > s.peso) { s.peso = luz + 0.01; s.lx = ev.x; s.ly = ev.y; s.lz = ev.z; }
  }

  /**
   * Rastro de giro: faíscas coloridas tangentes à borda da roda, tantas por segundo quanto o giro (0..1) pedir.
   * `p` e `q`: pose do corpo; `lado`: cor do bey; `y`: altura da borda no quadro do corpo; `sentido`: ±1.
   */
  rastro(lado: number, p: { x: number; y: number; z: number }, q: Parameters<typeof rotate>[0], raio: number, y: number, sentido: number, giro: number, dt: number): void {
    const a = this.alvo, taxa = a.look.rastroGiro;
    if (taxa <= 0 || giro <= 0) return;
    this.restoRastro[lado] = (this.restoRastro[lado] ?? 0) + taxa * giro * dt;
    const n = Math.floor(this.restoRastro[lado] as number);
    this.restoRastro[lado] = (this.restoRastro[lado] as number) - n;
    for (let i = 0; i < n; i++) {
      const th = alea(a) * 2 * Math.PI, c = Math.cos(th), sn = Math.sin(th);
      const o = rotate(q, v(raio * c, y, raio * sn)), t = rotate(q, v(-sn * sentido, 0, c * sentido)), vel = 0.25 * giro;
      risco(a, p.x + o.x, p.y + o.y, p.z + o.z, t.x * vel, t.y * vel, t.z * vel, 0.14, 0.006, lado);
    }
  }
}
