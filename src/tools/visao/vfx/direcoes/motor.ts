// claude---(vfx-opus)
// O motor das direções de arte: recebe os eventos do VFX (no tempo do render) e as poses dos beys, decide QUANDO cada
// efeito sai (nível pelos limiares, rajada fundida, taxa do deslize, janela do lançamento) e chama a direção ativa.
// Sem three (as camadas da tela ficam em tela-direcoes.ts); a batalha e a demo (vfx-demo/) usam o mesmo motor.

import { DT } from '../../../../sim/mundo.ts';
import type { Evento } from '../evento.ts';
import { classificar } from '../niveis.ts';
import type { LimiaresVfx, Nivel } from '../niveis.ts';
import type { Cor3 } from '../receitas.ts';
import type { Direcao, Lance } from './direcao.ts';
import { Particulas } from './particulas.ts';
import { Pincel } from './pincel.ts';
import { Rajada, chavePar } from './rajada.ts';
import { MetalEstado } from './metal-estado.ts'; // claude---(vfx-astra)
import { MetalGolpes } from './metal-golpes.ts';

export interface PoseBey { x: number; y: number; z: number; px: number; py: number; pz: number; vx: number; vz: number; ativo: boolean }
export const poseVazia = (): PoseBey => ({ x: 0, y: 0, z: 0, px: 0, py: 0, pz: 0, vx: 0, vz: 0, ativo: false });

/** janela do lançamento, s do render: o voo do lançador até o pouso */
export const JANELA_VOO = 0.6;
/** intervalo mínimo entre duas batidas de parede do mesmo bey, s */
const RESPIRO_PAREDE = 0.12;

export class MotorDirecoes {
  readonly metal = new MetalEstado(); // claude---(vfx-astra)
  readonly golpesMetal = new MetalGolpes();
  private lancamentoMetal = true; // claude---(vfx-astra)
  readonly luz = new Particulas(4000);
  readonly materia = new Particulas(1500);
  readonly frente = new Particulas(400);
  readonly pincel = new Pincel(this.luz, this.materia, this.frente);
  readonly poses: PoseBey[];
  direcao: Direcao | null = null;
  /** altura do estádio (x, z) → y; a do último quadro */
  altura: (x: number, z: number) => number = () => 0;
  lim: LimiaresVfx;
  /** tremor pedido desde o último `tirarTremor`, m */
  private tremor = 0;
  private readonly cores: readonly Cor3[];
  private readonly rajada = new Rajada();
  private readonly pousou: boolean[];
  private readonly ultimaParede: number[];
  /** s de sim entre dois fatos `contato` */
  private readonly dtContato: number;

  constructor(lim: LimiaresVfx, cores: readonly Cor3[], dtContato: number) {
    this.lim = lim; this.cores = cores; this.dtContato = dtContato;
    this.poses = cores.map(poseVazia);
    this.pousou = cores.map(() => false);
    this.ultimaParede = cores.map(() => -1);
  }

  novaRodada(): void {
    this.metal.limpar(); this.golpesMetal.limpar(); // claude---(vfx-astra)
    this.lancamentoMetal = true; // claude---(vfx-astra)
    this.luz.limpar(); this.materia.limpar(); this.frente.limpar(); this.rajada.limpar();
    this.pousou.fill(false); this.ultimaParede.fill(-1); this.tremor = 0;
  }

  /** sem a janela do lançamento (cenas da demo que já começam no piso) */
  semVoo(): void { this.pousou.fill(true); this.lancamentoMetal = false; } // claude---(vfx-astra)

  tirarTremor(): number { const t = this.tremor; this.tremor = 0; return t; }
  private pedir(t: number): void { this.tremor = Math.max(this.tremor, t); }

  private lance(
    ev: { x: number; y: number; z: number; nx: number; ny: number; nz: number; materiais: Evento['materiais'] }, lado: number, vel?: number
  ): Lance {
    const m = ev.materiais, p = this.poses[lado] ?? poseVazia(), v = Math.sqrt(p.vx * p.vx + p.vz * p.vz);
    const classe = m[0] === 'borracha' || m[1] === 'borracha' ? 'borracha' : m[0] === 'metal' && m[1] === 'metal' ? 'metal'
      : m[0] === 'metal' || m[1] === 'metal' ? 'misto' : 'plastico';
    return {
      x: ev.x, y: ev.y, z: ev.z, nx: ev.nx, ny: ev.ny, nz: ev.nz, lado, classe,
      cor: this.cores[lado] ?? [1, 1, 1], outra: this.cores[1 - lado] ?? [1, 1, 1],
      piso: this.altura(ev.x, ev.z), vel: vel ?? v, vx: v > 1e-6 ? p.vx / v : 0, vz: v > 1e-6 ? p.vz / v : 0,
    };
  }

  /** Um evento do VFX, no tempo do render (o mesmo que o emissor antigo recebe). `nivel` força o nível (demo). */
  evento(ev: Evento, nivel?: Nivel): void {
    const d = this.direcao, p = this.pincel, lim = this.lim, t = ev.tick * DT;
    if (!d) return;
    // claude---(vfx-astra) orçamento total 96 sprites; outros looks conservam seus tetos.
    this.luz.teto = d.sigla === 'M' ? 8 : this.luz.capacidade;
    this.materia.teto = d.sigla === 'M' ? 88 : this.materia.capacidade;
    this.frente.teto = d.sigla === 'M' ? 0 : this.frente.capacidade;
    if (d.sigla === 'M') {
      this.golpesMetal.avancar(ev.tick);
      const l = this.lance(ev, Math.max(0, ev.a));
      if (ev.tipo === 'choque' || ev.tipo === 'teste') this.metal.choque(p, l,
        nivel ?? classificar(ev.magnitude, lim.impulsoBeyBey), t, this.golpesMetal.investindo(ev.a, ev.b, ev.tick));
      else if (ev.tipo === 'saiu' || ev.tipo === 'parou') this.metal.terminar(p, l, ev.tipo, t);
      return;
    }
    const lado = Math.max(0, ev.a);
    if (ev.tipo === 'choque' || ev.tipo === 'teste') {
      const n = nivel ?? classificar(ev.magnitude, lim.impulsoBeyBey);
      if (n === 0 || !this.rajada.deixa(chavePar(ev.a, ev.b), t, n)) return;
      this.pedir(d.choque(p, this.lance(ev, lado), n));
    } else if (ev.tipo === 'saiu') this.pedir(d.ringOut(p, this.lance(ev, lado)));
    else if (ev.tipo === 'parou') this.pedir(d.parou(p, this.lance(ev, lado)));
    else if (ev.par === 'bey-bey') {
      if (
        ev.materiais[0] === 'metal' && ev.materiais[1] === 'metal' && ev.deslizamento >= lim.deslizamentoMinimo
      ) d.atrito(p, this.lance(ev, lado, ev.deslizamento), this.dtContato);
    } else if (ev.par === 'roda-chao') {
      const n = nivel ?? classificar(ev.magnitude, lim.forcaEstadio);
      if (n >= 2 && t - (this.ultimaParede[lado] ?? -1) > RESPIRO_PAREDE) {
        this.ultimaParede[lado] = t;
        this.pedir(d.parede(p, this.lance(ev, lado), n, 0));
      } else if (ev.deslizamento >= lim.deslizamentoMinimo) d.parede(p, this.lance(ev, lado, ev.deslizamento), Math.min(1, n) as Nivel, this.dtContato);
    } else if (ev.deslizamento >= lim.deslizamentoMinimo) d.poeira(p, this.lance(ev, lado, ev.deslizamento), this.dtContato);
  }

  /** Um quadro: lançamento pelas poses (já escritas em `poses`), partículas. `agora` = tempo do render desde o lançamento. */
  quadro(dt: number, agora: number, altura: (x: number, z: number) => number): void {
    const d = this.direcao;
    this.altura = altura;
    // claude---(vfx-astra) passos de apresentação e golpes no tick que a tela mostra.
    if (d?.sigla === 'M') {
      this.luz.teto = 8; this.materia.teto = 88; this.frente.teto = 0;
      this.metal.quadro(this.pincel, dt, agora); this.golpesMetal.avancar(Math.floor(agora / DT + 1e-9));
      this.poses.forEach((ps, lado) => {
        if (!ps.ativo || this.metal.fim) return;
        const l = this.lance({ x: ps.x, y: ps.y, z: ps.z, nx: 1, ny: 0, nz: 0, materiais: ['metal', 'metal'] }, lado);
        this.golpesMetal.quadro(this.pincel, l, agora);
        if (this.lancamentoMetal && dt > 0 && agora < 0.5) d.voo(this.pincel, l, Math.max(0, 1 - agora / 0.5), dt);
      });
    }
    if (d && dt > 0) {
      this.poses.forEach((ps, lado) => {
        if (!ps.ativo || this.pousou[lado] || agora > JANELA_VOO + 0.4) return;
        const piso = altura(ps.px, ps.pz);
        const l = this.lance({ x: ps.px, y: ps.py, z: ps.pz, nx: 0, ny: 1, nz: 0, materiais: ['metal', 'metal'] }, lado);
        // claude---(vfx-astra)
        if (ps.py > piso + (d.sigla === 'M' ? 0.005 : 0.002)) {
          if (d.sigla !== 'M') d.voo(this.pincel, { ...l, x: ps.x, y: ps.y, z: ps.z }, Math.max(0, 1 - agora / JANELA_VOO), dt);
        }
        else { this.pousou[lado] = true; this.pedir(d.pouso(this.pincel, { ...l, y: piso })); }
      });
    }
    this.luz.atualizar(dt, altura);
    this.materia.atualizar(dt, altura);
    this.frente.atualizar(dt);
  }
}
