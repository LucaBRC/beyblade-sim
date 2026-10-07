// claude---(vfx-opus)
// A ponte entre a batalha (vfx.ts, nucleo.ts) e as direções: com uma direção ativa, o núcleo desvia os eventos para o
// motor (em vez do emissor antigo), a ponte copia as poses do tick de render para o motor e desenha a tela das direções.
// Os efeitos antigos (emissor, rastro de faíscas, lançamento, luzes de palco, linhas de rastro) ficam desligados.
// ?limiares=a,b,c,d troca SÓ AQUI os limiares do impulso (leve, médio, forte, fortíssimo, N·s), para provar a proposta
// sem gravar nada em data/vfx/impactos.ts.

import * as THREE from 'three';
import { DT } from '../../../../sim/mundo.ts';
import { LOOKS } from '../looks.ts';
import type { Look } from '../looks.ts';
import type { LimiaresVfx } from '../niveis.ts';
import type { NucleoVfx } from '../nucleo.ts';
import type { Cor3 } from '../receitas.ts';
import type { Direcao } from './direcao.ts';
import { comEfeitos3ds } from './ds3.ts'; // claude---(leva-efeitos-sons)
import { DIRECOES } from './index.ts';
import { MotorDirecoes } from './motor.ts';
import { TelaDirecoes } from './tela-direcoes.ts';

/** janela da velocidade dos beys, em ticks (10 ms) */
const JANELA_V = 20;

export function limiaresDaUrl(busca: string, base: LimiaresVfx): LimiaresVfx {
  const v = new URLSearchParams(busca).get('limiares')?.split(',').map(Number);
  if (!v || v.length !== 4 || v.some((x) => !(x > 0))) return base;
  return { ...base, impulsoBeyBey: { leve: v[0]!, medio: v[1]!, forte: v[2]!, fortissimo: v[3]! } };
}

/** O look que o palco e o bloom do vfx.ts entendem, a partir da direção (os campos de efeito antigo zerados). */
export const lookDe = (d: Direcao): Look => ({
  ...LOOKS[0]!, nome: d.nome, fundo: d.palco.fundo, hemi: d.palco.hemi, sol: d.palco.sol, bloom: d.palco.bloom, luzes: 0, rastroGiro: 0, anime: false, aura: 0,
  titulo: d.titulo, descricao: d.descricao, // claude---(ux-efeitos) o aviso do V lê o título e a descrição do look que entrou
});

export class PonteDirecoes {
  readonly motor: MotorDirecoes;
  readonly tela: TelaDirecoes;
  private readonly nucleo: NucleoVfx;
  private tAnterior = 0;

  constructor(cena: THREE.Scene, nucleo: NucleoVfx, lim: LimiaresVfx, cores: readonly Cor3[], dtContato: number) {
    this.nucleo = nucleo;
    this.motor = new MotorDirecoes(limiaresDaUrl(typeof location === 'undefined' ? '' : location.search, lim), cores, dtContato);
    this.tela = new TelaDirecoes(cena, this.motor, cores);
  }

  private readonly envolvidas = new Map<Direcao, Direcao>(); // claude---(leva-efeitos-sons)
  private com3ds(d: Direcao): Direcao { let e = this.envolvidas.get(d); if (!e) { e = comEfeitos3ds(d); this.envolvidas.set(d, e); } return e; }

  /** Índice de look da batalha → direção (os primeiros são os LOOKS antigos). */
  ativar(look: number): Direcao | null {
    const d = DIRECOES[look - LOOKS.length] ?? null;
    // claude---(vfx-astra) trocar look limpa resíduos sem refazer um lançamento no meio da rodada.
    if (d !== this.motor.direcao && (d?.sigla === 'M' || this.motor.direcao?.sigla === 'M')) {
      this.motor.novaRodada(); this.motor.semVoo(); this.tela.limpar(); this.tAnterior = this.nucleo.relogio.tRender;
      this.nucleo.relogio.congelado = 0; this.nucleo.sinais.hitstop = 0;
    }
    if (d !== this.motor.direcao && (d?.sigla === 'Q' || this.motor.direcao?.sigla === 'Q')) { // claude---(vfx-quarks)
      this.tela.limpar();
    }
    // claude---(leva-efeitos-sons) a direção D ganha os efeitos do 3DS atrás da opção (direcoes/ds3.ts); desligada, só repassa
    this.motor.direcao = d?.sigla === 'D' ? this.com3ds(d) : d;
    this.nucleo.desvio = d ? (ev) => this.motor.evento(ev) : null;
    if (!d) this.tela.esconder();
    return d;
  }

  novaRodada(): void { this.motor.novaRodada(); this.tela.limpar(); this.tAnterior = 0; }

  /** Depois de `ciclo.quadro`: poses do tick de render → motor → tela. Devolve o tremor pedido, m. */
  quadro(camera: THREE.PerspectiveCamera, alturaTela: number, dtTela = 0): number { // claude---(vfx-astra)
    const n = this.nucleo, d = n.poses.d, t = n.relogio.tRender, dt = Math.max(0, t - this.tAnterior);
    if (!this.motor.direcao) { this.tela.esconder(); return 0; }
    this.tAnterior = t;
    this.motor.poses.forEach((p, lado) => {
      const k = n.poses.indice(n.tickRender, lado), k0 = n.poses.indice(n.tickRender - JANELA_V, lado);
      const passou = Math.max(1, Math.min(JANELA_V, n.tickRender - n.poses.primeiro)) * DT;
      p.x = d[k]!; p.y = d[k + 1]!; p.z = d[k + 2]!; p.px = d[k + 7]!; p.py = d[k + 8]!; p.pz = d[k + 9]!;
      p.vx = (d[k]! - d[k0]!) / passou; p.vz = (d[k + 2]! - d[k0 + 2]!) / passou; p.ativo = d[k + 10]! > 0;
    });
    const altura = n.altura ?? ((): number => 0);
    // claude---(vfx-astra) poeira do fim assenta mesmo quando o sim terminou sem pós-rodada.
    this.motor.quadro(this.motor.direcao.sigla === 'M' && this.motor.metal.fim ? dtTela : dt, t, altura);
    this.tela.escrever(t, camera, alturaTela, dt); // claude---(vfx-quarks)
    return this.motor.tirarTremor();
  }
}
