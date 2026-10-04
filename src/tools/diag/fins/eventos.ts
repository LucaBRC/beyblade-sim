// claude---(diag-fins)
// Agrupa os contatos bey × bey do par em eventos de impacto (spec §2): um evento dura até haver FOLGA_EVENTO_S sem contato.
// A fase de compressão é a corrida de ticks, a partir do começo, em que ainda há aproximação normal pré-solver.
import { APROXIMACAO_ZERO, FOLGA_EVENTO_S, type EventoImpacto } from './tipos.ts';

interface Aberto extends EventoImpacto { tick0: number; tickN: number; comprimindo: boolean }

export class RastreadorEventos {
  readonly fechados: EventoImpacto[] = [];
  private aberto: Aberto | null = null;
  private readonly dt: number;
  constructor(dt: number) { this.dt = dt; }

  /** Um tick com impulso normal jn > 0 no par. Devolve o evento em curso e há quantos ticks ele começou. */
  contato(tick: number, jn: number, aproximacao: number, aproxCentros: number, raios: [number, number]): { evento: EventoImpacto; ticksDesdeInicio: number } {
    let e = this.aberto;
    if (e && (tick - e.tickN) * this.dt > FOLGA_EVENTO_S) { this.fechar(); e = null; }
    if (!e) {
      e = { t0: tick * this.dt, t1: tick * this.dt, J: 0, Jcomp: 0, vAprox: 0, vCentros: 0, raios, perda: [0, 0], tick0: tick, tickN: tick, comprimindo: true };
      this.aberto = e;
    }
    e.tickN = tick;
    e.t1 = tick * this.dt;
    e.J += jn;
    if (e.comprimindo && tick > e.tick0 && aproximacao <= APROXIMACAO_ZERO) e.comprimindo = false;
    if (e.comprimindo) { e.Jcomp += jn; if (aproximacao > e.vAprox) e.vAprox = aproximacao; if (aproxCentros > e.vCentros) e.vCentros = aproxCentros; }
    return { evento: e, ticksDesdeInicio: tick - e.tick0 };
  }

  /** Fecha o evento aberto (a folga venceu ou a batalha acabou). */
  fechar(): void {
    if (!this.aberto) return;
    const { tick0: _a, tickN: _b, comprimindo: _c, ...pronto } = this.aberto;
    this.fechados.push(pronto);
    this.aberto = null;
  }
}
