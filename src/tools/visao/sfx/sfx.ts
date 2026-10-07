// claude---(sfx-gemini)
import type { LimiaresVfx } from '../vfx/niveis.ts';
import type { Evento } from '../vfx/evento.ts';
import type { Rodada } from '../batalha.ts';
import { DT } from '../../../sim/mundo.ts';
import { MotorSfx } from './motor.ts';
import { type EstadoVolume, ESTADO_VOLUME_INICIAL, aplicarTecla, textoHudVolume } from './volume.ts';
import {
  disparosDoChoque, disparosDaParede, disparosDoFato,
  fatosNovos, podeTocar
} from './mapa.ts';
import { atualizarParado, ESTADO_PARADO_INICIAL } from './parado.ts';
import { COOLDOWN } from './config.ts';
import type { Origem } from './extras-3ds.ts'; // claude---(leva-efeitos-sons)
import type { Disparo } from './mapa.ts';
import { opcoes3ds } from '../opcoes-3ds.ts';
import { VARIANTES_BANCO, disparosFinais, uiFinal, type ModoSom } from './banco.ts'; // claude---(sfx-bonitos)
import { bancoSom } from './banco-estado.ts';

export class Sfx {
  private lim: LimiaresVfx;
  private motor = new MotorSfx();
  private estadoVolume = ESTADO_VOLUME_INICIAL;
  private estadoParado = ESTADO_PARADO_INICIAL;
  
  private rodadaRef: Rodada | null = null;
  private rodizioChoque = 0;
  private cursorFatos = 0;
  private usosBanco = new Map<string, number>(); // claude---(sfx-bonitos) quantas vezes cada som de nome único já tocou: a variação do banco CC0 gira 1, 2, 3
  private jaLancou = false;

  private ultimoChoque: number | undefined;
  private ultimoParede: [number | undefined, number | undefined] = [undefined, undefined];

  constructor(lim: LimiaresVfx, alvo: Window) {
    this.lim = lim;
    this.motor.instalarDesbloqueio(alvo);
    void this.motor.carregar();
    // claude---(leva-efeitos-sons) UI do 3DS: o keydown do main não entrega Espaço nem R aqui
    alvo.addEventListener('keydown', (e) => { if (!e.repeat) this.ui(e.code); }); // claude---(sfx-bonitos) a UI do 3DS ou a do banco CC0
    alvo.document.addEventListener('visibilitychange', () => {
      if (alvo.document.hidden) this.motor.suspender();
      else this.motor.retomar();
    });
  }

  /**
   * claude---(leva-efeitos-sons) com a opção "Sons do 3DS" ligada, o disparo vira o do conjunto do 3DS (extras-3ds.ts); claude---(sfx-bonitos) senão,
   * com o banco CC0 escolhido (banco.ts), o dele; com as duas desligadas, é o de sempre (o 3DS ganha do banco se as duas estiverem ligadas)
   */
  private tocar(d: Disparo, origem: Origem): void {
    const usos = this.usosBanco.get(d.nome) ?? 0;
    if (d.nome in VARIANTES_BANCO) this.usosBanco.set(d.nome, usos + 1);
    for (const x of disparosFinais(d, origem, usos, (n) => this.motor.tem(n), this.modo())) this.motor.tocar(x.nome, x);
  }

  private ui(code: string): void { // claude---(sfx-bonitos) o 3DS tem a sua UI; senão, a do banco CC0, se ele está ligado
    for (const d of uiFinal(code, (n) => this.motor.tem(n), this.modo())) this.motor.tocar(d.nome, d);
  }

  private modo(): ModoSom { return { sons3ds: opcoes3ds.sons, cc0: bancoSom.cc0 }; } // claude---(sfx-bonitos)

  aoEvento(ev: Evento): void {
    const agora = ev.tick * DT;

    if (ev.tipo === 'choque' || ev.tipo === 'teste') {
      if (podeTocar(this.ultimoChoque, agora, COOLDOWN.choque)) {
        const disparos = disparosDoChoque(ev.magnitude, ev.materiais, this.rodizioChoque);
        if (disparos.length > 0) { this.rodizioChoque++; this.ultimoChoque = agora; }
        for (const d of disparos) this.tocar(d, 'choque');
      }
    } else if (ev.tipo === 'contato') {
      if (ev.par === 'roda-chao' && (ev.a === 0 || ev.a === 1)) {
        const bey = ev.a;
        if (podeTocar(this.ultimoParede[bey], agora, COOLDOWN.parede)) {
          const disparos = disparosDaParede(ev.magnitude, this.lim.forcaEstadio, this.rodizioChoque);
          if (disparos.length > 0) {
            this.rodizioChoque++;
            this.ultimoParede[bey] = agora;
            for (const d of disparos) this.tocar(d, 'parede');
          }
        }
      }
    }
  }

  // claude---(sfx-corte) sem zumbido do giro nem música de vitória nem raspão: o dono cortou (03-10-2026)
  novaRodada(rodada: Rodada): void {
    this.motor.pararTudo();
    if (bancoSom.cc0) void this.motor.carregarBanco(); // claude---(sfx-bonitos) o banco CC0 só baixa quando a opção liga
    this.cursorFatos = 0;
    this.jaLancou = false;
    this.rodizioChoque = 0;
    this.ultimoChoque = undefined;
    this.ultimoParede = [undefined, undefined];
    this.estadoParado = ESTADO_PARADO_INICIAL;
    this.rodadaRef = rodada;
  }

  quadro(rodada: Rodada, pausado: boolean, tRender: number): void {
    if (this.rodadaRef !== rodada) {
      this.novaRodada(rodada);
    }

    const agoraParede = performance.now() / 1000;
    const resParado = atualizarParado(this.estadoParado, rodada.mundo.tick, agoraParede);
    this.estadoParado = resParado.estado;

    const res = fatosNovos(rodada.fatos, this.cursorFatos);
    this.cursorFatos = res.novoCursor;

    for (const f of res.novos) {
      const disparos = disparosDoFato(f, !this.jaLancou);
      for (const d of disparos) this.tocar(d, 'fato');
      if (f.tipo === 'lancou') this.jaLancou = true;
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
