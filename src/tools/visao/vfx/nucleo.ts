// claude---(vfx)
// Núcleo do VFX, sem three: lê os fatos do sim (por `Rodada.ultimos` e pelos choques), guarda as poses por tick,
// põe os eventos numa fila e só dispara cada um quando o RELÓGIO DO RENDER chega no tick dele. O sim nunca é
// escrito aqui: o render pede o snapshot pelo tempo da sim (anel de poses) e pode ficar atrás dele no hitstop.

import { giro } from '../../../sim/corpo.ts';
import type { Corpo } from '../../../sim/corpo.ts';
import { DT } from '../../../sim/mundo.ts';
import type { Choque, Contexto, Rodada } from '../batalha.ts';
import { Emissor, limparSinais, novosSinais } from './emissor.ts';
import { eventoDeTeste } from './evento.ts';
import type { Evento } from './evento.ts';
import { LOOKS, QUALIDADES } from './looks.ts';
import type { Qualidade } from './looks.ts';
import type { Nivel, LimiaresVfx } from './niveis.ts';
import type { Arena } from '../../../sim/arena.ts';
import { Pool } from './pool.ts';
import type { Altura } from './pool.ts';
import { AnelDePoses } from './poses.ts';
import type { Camadas } from './receitas.ts';
import { ATRASO_LENTO, RelogioVisual } from './relogio.ts'; // claude---(golpe-final) ATRASO_LENTO

/** claude---(golpe-final) s de sim de eventos guardados para o replay do golpe final */
const HISTORICO_S = 2;
import { LancamentoVfx } from './lancamento.ts';
import { pontoDeSaida } from './ringout.ts';

export class NucleoVfx {
  readonly relogio = new RelogioVisual();
  readonly poses = new AnelDePoses(4096, 2);
  readonly camadas: Camadas;
  readonly emissor: Emissor;
  readonly sinais = novosSinais();
  /** chamado quando um evento é disparado (no tempo do render), por exemplo para as marcas de choque de depuração */
  aoEvento: ((ev: Evento) => void) | null = null;
  /** tick que o render mostra agora */
  tickRender = 0;
  /** quantos hitstops foram concedidos nesta rodada */
  hitstops = 0;
  /** claude---(sem-hitstop) desligado por padrão: o dono achou ruim a tela congelar no impacto mais forte (03-10-2026) */
  hitstopLigado = false;
  /** claude---(vfx-opus) com uma direção de arte ativa (direcoes/ponte.ts), os eventos vão para ela e não para o emissor antigo */
  desvio: ((ev: Evento) => void) | null = null;
  look = 0;
  private readonly lim: LimiaresVfx;
  private fila: Evento[] = [];
  /** claude---(golpe-final) os eventos já disparados nos últimos HISTORICO_S s de sim, para o replay do golpe final (rebobinar) */
  private historico: Evento[] = [];
  private cabeca = 0;
  private corpos: readonly Corpo[] = [];
  private omegaRef = 500;
  private tSim = 0;
  altura: Altura | undefined;
  private readonly q = { x: 0, y: 0, z: 0, w: 1 };
  private readonly p = { x: 0, y: 0, z: 0 };
  arena: Arena | undefined;

  constructor(lim: LimiaresVfx, cores: readonly number[], dtContato: number) {
    const max = QUALIDADES[0] as Qualidade;
    this.camadas = { faiscas: new Pool(max.faiscas), brilhos: new Pool(max.brilhos), aneis: new Pool(max.aneis), fumacas: new Pool(max.fumacas) };
    this.emissor = new Emissor(this.camadas, lim, cores, dtContato);
    this.lim = lim;
    this.emissor.alvo.look = LOOKS[0]!;
  }

  definirLook(i: number): void { this.look = i; this.emissor.alvo.look = LOOKS[i] ?? LOOKS[0]!; }

  /** Tetos dos pools e multiplicador de emissão do preset; o buffer nunca é realocado. */
  aplicarQualidade(q: Qualidade): void {
    this.camadas.faiscas.definirTeto(q.faiscas); this.camadas.fumacas.definirTeto(q.fumacas);
    this.camadas.aneis.definirTeto(q.aneis); this.camadas.brilhos.definirTeto(q.brilhos);
    this.emissor.alvo.emissao = q.emissao;
  }

  novaRodada(rodada: Rodada, ctx: Contexto): void {
    for (const c of Object.values(this.camadas)) c.limpar();
    this.fila = []; this.cabeca = 0; this.hitstops = 0; this.tickRender = 0; this.tSim = 0; this.historico = []; // claude---(golpe-final)
    this.corpos = rodada.mundo.corpos;
    this.omegaRef = ctx.omegaLancador;
    this.altura = (x, z) => ctx.chao.altura(x, z);
    this.arena = ctx.arena;
    this.relogio.reiniciar();
    this.poses.limpar();
    this.poses.gravar(rodada.mundo.tick, this.corpos);
    limparSinais(this.sinais);
    // claude---(vfx-gemini)
    this.lancamento.novaRodada();
  }

  /** Depois de cada `avancar`: guarda a pose do tick e enfileira os eventos dos fatos. */
  aoTick(rodada: Rodada, choques: readonly Choque[]): void {
    const { mundo } = rodada, lim = this.lim;
    this.poses.gravar(mundo.tick, mundo.corpos);
    for (const k of choques) {
      this.fila.push({
        tipo: 'choque', tick: k.tick, x: k.ponto.x, y: k.ponto.y, z: k.ponto.z, nx: k.normal.x, ny: k.normal.y, nz: k.normal.z,
        magnitude: k.impulso, par: 'bey-bey', materiais: k.materiais, deslizamento: 0, a: k.a, b: k.b,
      });
    }
    for (const f of rodada.ultimos) {
      if (f.tipo === 'contato') {
        if (f.par === 'bey-bey') { if (choques.some((k) => k.tick === f.tick)) continue; }
        else if (f.deslizamento < lim.deslizamentoMinimo && f.forca < lim.forcaEstadio.forte) continue;
        this.fila.push({
          tipo: 'contato', tick: f.tick, x: f.ponto.x, y: f.ponto.y, z: f.ponto.z, nx: f.normal.x, ny: f.normal.y, nz: f.normal.z,
          magnitude: f.par === 'bey-bey' ? f.forca * DT : f.forca, par: f.par, materiais: f.materiais, deslizamento: f.deslizamento, a: f.a, b: f.b,
        });
      } else if (f.tipo === 'parou') { // claude---(vfx-opus) sleep-out: só as direções desenham
        const c = mundo.corpos[f.corpo]!;
        this.fila.push({ tipo: 'parou', tick: f.tick, x: c.p.x, y: c.p.y, z: c.p.z, nx: 0, ny: 1, nz: 0, magnitude: 0, par: 'saiu', materiais: ['metal', 'metal'], deslizamento: 0, a: f.corpo, b: -1 });
      } else if (f.tipo === 'saiu') {
        const c = mundo.corpos[f.corpo]!;
        // claude---(vfx-gemini)
        const d = this.arena ? pontoDeSaida(c.p.x, c.p.y, c.p.z, this.arena.raioFora, this.altura) : { x: c.p.x, y: c.p.y, z: c.p.z, nx: 0, ny: 1, nz: 0 };
        this.fila.push({ tipo: 'saiu', tick: f.tick, x: d.x, y: d.y, z: d.z, nx: d.nx, ny: d.ny, nz: d.nz, magnitude: 0, par: 'saiu', materiais: ['metal', 'metal'], deslizamento: 0, a: f.corpo, b: -1 });
      }
    }
  }

  /** Impacto de demonstração (tecla I) com a grandeza do menor valor do nível: passa pelos mesmos limiares. */
  testeImpacto(nivel: Nivel, x: number, y: number, z: number): void {
    const l = this.lim.impulsoBeyBey;
    const mag = [l.leve * 0.5, l.leve, l.medio, l.forte, l.fortissimo][nivel] as number;
    this.fila.push(eventoDeTeste(Math.floor(this.relogio.tRender / DT), x, y, z, mag));
  }

  /** Um quadro de tela. `tSim` = tick do sim × DT. Devolve quanto o render andou, s de sim. */
  quadro(dtReal: number, escala: number, tSim: number): number {
    this.tSim = tSim;
    const dt = this.relogio.avancar(dtReal, escala, tSim), tR = this.relogio.tRender;
    while (this.cabeca < this.fila.length) {
      const ev = this.fila[this.cabeca] as Evento;
      if (ev.tick * DT > tR + 1e-12) break;
      this.cabeca++;
      this.despachar(ev);
    }
    if (this.cabeca > 64) { this.fila.splice(0, this.cabeca); this.cabeca = 0; }
    this.tickRender = Math.floor(tR / DT + 1e-9);
    if (dt > 0 && !this.desvio) { // claude---(vfx-opus) a direção ativa tem rastro e lançamento próprios
      this.girar(dt);
      // claude---(vfx-gemini)
      this.lancamento.processar(this, dt);
    }
    for (const c of Object.values(this.camadas)) c.atualizar(dt, c === this.camadas.faiscas ? this.altura : undefined);
    return dt;
  }

  /**
   * claude---(golpe-final) Volta o render ao `tick` (só o desenho: o sim não muda) e põe de novo na fila os eventos dele em diante,
   * para o golpe final passar outra vez (em câmera lenta, com o fim-rodada.ts). Recusa (false) se o tick não está no passado do
   * render ou passou do que o anel de poses e a câmera lenta aguentam (ATRASO_LENTO).
   */
  rebobinar(tick: number, realce?: { readonly tick: number; readonly minimo: number }): boolean { // claude---(fim-epico) realce: o choque desse tick volta com pelo menos `minimo` de impulso
    const t = tick * DT, tR = this.relogio.tRender;
    if (!(t < tR) || this.tSim - t > ATRASO_LENTO || tick < this.poses.primeiro) return false;
    const de = this.historico.filter((ev) => ev.tick >= tick).map((ev) => (realce && ev.tipo === 'choque' && ev.tick === realce.tick ? { ...ev, magnitude: Math.max(ev.magnitude, realce.minimo) } : ev));
    this.historico = this.historico.filter((ev) => ev.tick < tick);
    this.fila = [...de, ...this.fila.slice(this.cabeca)];
    this.cabeca = 0;
    this.relogio.tRender = t; this.relogio.congelado = 0;
    this.tickRender = tick;
    return true;
  }

  private despachar(ev: Evento): void {
    this.historico.push(ev); // claude---(golpe-final)
    if (this.historico.length > 512 || (this.historico[0] && ev.tick - this.historico[0].tick > HISTORICO_S / DT)) this.historico = this.historico.filter((x) => ev.tick - x.tick <= HISTORICO_S / DT).slice(-512);
    if (this.desvio) this.desvio(ev); else this.emissor.processar(ev, this.sinais); // claude---(vfx-opus)
    if (this.sinais.hitstop > 0) {
      if (this.hitstopLigado && this.relogio.congelar(this.sinais.hitstop, this.tSim)) this.hitstops++; // claude---(sem-hitstop)
      this.sinais.hitstop = 0;
    }
    this.aoEvento?.(ev);
  }

  // claude---(vfx-gemini)
  readonly lancamento = new LancamentoVfx();

  /** intensidade do giro normalizada por corpo (0 a 1) */
  readonly giroNormal: number[] = [0, 0];

  /** Rastro de giro na borda da roda, na pose do tick que o render mostra. */
  private girar(dt: number): void {
    this.corpos.forEach((c, lado) => {
      if (!c.ativo) {
        this.giroNormal[lado] = 0;
        return;
      }
      const d = this.poses.d, o = this.poses.indice(this.tickRender, lado), q = this.q, p = this.p;
      p.x = d[o] as number; p.y = d[o + 1] as number; p.z = d[o + 2] as number;
      q.x = d[o + 3] as number; q.y = d[o + 4] as number; q.z = d[o + 5] as number; q.w = d[o + 6] as number;
      const s = c.spec;
      const g = Math.min(1, Math.abs(giro(c)) / this.omegaRef);
      this.giroNormal[lado] = g;
      this.emissor.rastro(lado, p, q, s.roda.raio, s.roda.alturaBase + 0.003 - s.l, s.sentido, g, dt);
    });
  }
}
