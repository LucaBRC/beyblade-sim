// claude---(sfx-gemini)
import type { LimiaresVfx } from '../vfx/niveis.ts';
import type { Evento } from '../vfx/evento.ts';
import type { Rodada } from '../batalha.ts';
import { giro } from '../../../sim/corpo.ts';
import { DT } from '../../../sim/mundo.ts';
import { MotorSfx, type ControleLoop } from './motor.ts';
import { type EstadoVolume, ESTADO_VOLUME_INICIAL, aplicarTecla, textoHudVolume } from './volume.ts';
import {
  disparosDoChoque, disparosDaParede, disparosDoFato, disparosDaVitoria,
  fatosNovos, podeTocar
} from './mapa.ts';
import { rpmDe, mixGiro } from './giro.ts';
import { alimentarRaspao, ganhoRaspao, CANAL_RASPAO_VAZIO, type CanalRaspao } from './raspao.ts';
import { atualizarParado, ESTADO_PARADO_INICIAL } from './parado.ts';
import { COOLDOWN } from './config.ts';

export class Sfx {
  private lim: LimiaresVfx;
  private motor = new MotorSfx();
  private estadoVolume = ESTADO_VOLUME_INICIAL;
  private estadoParado = ESTADO_PARADO_INICIAL;
  
  private rodadaRef: Rodada | null = null;
  private rodizioChoque = 0;
  private cursorFatos = 0;
  private jaLancou = false;
  private vitoriaTocou = false;
  private rpmReferencia = 5000;

  private ultimoChoque: number | undefined;
  private ultimoParede: [number | undefined, number | undefined] = [undefined, undefined];

  private canalRaspaoBey = CANAL_RASPAO_VAZIO;
  private canalRaspaoChao = CANAL_RASPAO_VAZIO;

  private loopsGiro: [ControleLoop | null, ControleLoop | null, ControleLoop | null][] = [
    [null, null, null],
    [null, null, null],
  ];
  private loopsRaspao: { bey: ControleLoop | null; chao: ControleLoop | null } = {
    bey: null, chao: null
  };

  constructor(lim: LimiaresVfx, alvo: Window) {
    this.lim = lim;
    this.motor.instalarDesbloqueio(alvo);
    void this.motor.carregar();
    alvo.document.addEventListener('visibilitychange', () => {
      if (alvo.document.hidden) this.motor.suspender();
      else this.motor.retomar();
    });
  }

  aoEvento(ev: Evento): void {
    const agora = ev.tick * DT;

    if (ev.tipo === 'choque' || ev.tipo === 'teste') {
      if (podeTocar(this.ultimoChoque, agora, COOLDOWN.choque)) {
        const disparos = disparosDoChoque(ev.magnitude, ev.materiais, this.lim.impulsoBeyBey, this.rodizioChoque);
        if (disparos.length > 0) { this.rodizioChoque++; this.ultimoChoque = agora; } // claude---(sfx-revisao) só arma se tocou
        for (const d of disparos) this.motor.tocar(d.nome, d);
      }
    } else if (ev.tipo === 'contato') {
      if (ev.par === 'roda-chao' && (ev.a === 0 || ev.a === 1)) {
        const bey = ev.a;
        if (podeTocar(this.ultimoParede[bey], agora, COOLDOWN.parede)) {
          const disparos = disparosDaParede(ev.magnitude, this.lim.forcaEstadio);
          if (disparos.length > 0) {
            this.ultimoParede[bey] = agora;
            for (const d of disparos) this.motor.tocar(d.nome, d);
          }
        }
        this.canalRaspaoChao = alimentarRaspao(this.canalRaspaoChao, ev, agora, this.lim);
      } else if (ev.par === 'bey-bey') {
        this.canalRaspaoBey = alimentarRaspao(this.canalRaspaoBey, ev, agora, this.lim);
      }
    }
  }

  novaRodada(rodada: Rodada, omegaLancador: number): void {
    this.motor.pararTudo();
    this.loopsGiro = [[null, null, null], [null, null, null]];
    this.loopsRaspao = { bey: null, chao: null };
    this.cursorFatos = 0;
    this.jaLancou = false;
    this.vitoriaTocou = false;
    this.rodizioChoque = 0;
    this.ultimoChoque = undefined;
    this.ultimoParede = [undefined, undefined];
    this.canalRaspaoBey = CANAL_RASPAO_VAZIO;
    this.canalRaspaoChao = CANAL_RASPAO_VAZIO;
    this.estadoParado = ESTADO_PARADO_INICIAL;
    this.rpmReferencia = rpmDe(omegaLancador);
    this.rodadaRef = rodada;
  }

  quadro(rodada: Rodada, pausado: boolean, tRender: number): void {
    if (this.rodadaRef !== rodada) {
      this.novaRodada(rodada, 500);
    }

    const agoraParede = performance.now() / 1000;
    const resParado = atualizarParado(this.estadoParado, rodada.mundo.tick, agoraParede);
    this.estadoParado = resParado.estado;

    const res = fatosNovos(rodada.fatos, this.cursorFatos);
    this.cursorFatos = res.novoCursor;

    for (const f of res.novos) {
      const disparos = disparosDoFato(f, !this.jaLancou);
      for (const d of disparos) this.motor.tocar(d.nome, d);
      if (f.tipo === 'lancou') this.jaLancou = true;
    }

    const fim = rodada.resultado !== null;
    if (fim && !this.vitoriaTocou) {
      this.vitoriaTocou = true;
      for (const d of disparosDaVitoria()) this.motor.tocar(d.nome, d);
    }

    if (this.motor.pronto) {
      if (!this.loopsRaspao.bey) this.loopsRaspao.bey = this.motor.loop('raspao_plastico_loop');
      if (!this.loopsRaspao.chao) this.loopsRaspao.chao = this.motor.loop('raspao_plastico_loop');
      
      const silenciar = pausado || fim || resParado.parado;

      const gBey = silenciar ? 0 : ganhoRaspao(this.canalRaspaoBey, tRender);
      this.loopsRaspao.bey?.definir(gBey, this.canalRaspaoBey.taxa);
      
      const gChao = silenciar ? 0 : ganhoRaspao(this.canalRaspaoChao, tRender);
      this.loopsRaspao.chao?.definir(gChao, this.canalRaspaoChao.taxa);

      const nomes = ['giro_2000rpm_loop', 'giro_5000rpm_loop', 'giro_8000rpm_loop'];
      rodada.mundo.corpos.forEach((c, i) => {
        if (i > 1) return;
        const rpm = (c.ativo && !silenciar) ? rpmDe(giro(c)) : 0;
        const vozes = mixGiro(rpm, this.rpmReferencia);
        
        for (let v = 0; v < 3; v++) {
          if (!this.loopsGiro[i]![v]) {
            this.loopsGiro[i]![v] = this.motor.loop(nomes[v]!);
          }
          this.loopsGiro[i]![v]?.definir(vozes[v]!.ganho, vozes[v]!.taxa);
        }
      });
    }
  }

  tecla(code: string): boolean {
    const n = aplicarTecla(this.estadoVolume, code);
    if (!n) return false;
    this.estadoVolume = n;
    this.motor.definirVolume(n);
    return true;
  }

  linhaHud(): string {
    return '\n' + textoHudVolume(this.estadoVolume);
  }
}
