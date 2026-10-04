// claude---(controles-manuais)
// Os golpes manuais do modo Arcade, como no beyblade-arena (acervo/planos/inspiracao-arena-duracao-jogo.md §3): uma barra de energia
// por lado (enche com o tempo e com as batidas), um golpe por vez (Investida, Bloqueio, Desvio), cada um com custo de barra. O
// jogador pede o golpe (`pedir`, ao apertar a tecla) ou a CPU decide (cpu.ts); o `aoTick`, chamado antes de cada passo, devolve os
// comandos do sim (golpes.ts) com o tick do mundo: é isso que vai para o replay. Tudo avança por tick, em função só da foto, dos
// fatos e da semente (nunca do relógio ou do quadro): a mesma rodada com a mesma semente e os mesmos pedidos repete.
import { criarPrng, type Prng } from '../core/prng.ts';
import type { Comando, Fato, NomeGolpe } from '../sim/comandos.ts';
import { decidirCpu } from './cpu.ts';
import { golpeLigado, type EstadoControles, type Foto, type Lado, type ParamsControles } from './controles-tipos.ts';
import { comandosDoGolpe } from './golpes.ts';

const LADOS: readonly Lado[] = [0, 1];
const outro = (l: Lado): Lado => (l === 0 ? 1 : 0);
/** semente da CPU = a da rodada misturada com uma constante: o PRNG do mundo não é tocado (o hash dele não depende da CPU) */
const SAL = 0x9e3779b9;

export class Controles {
  readonly barra: [number, number];
  /** o custo de barra de cada golpe (o HUD marca na barra) */
  readonly custos: Readonly<Record<NomeGolpe, number>>;
  private readonly p: ParamsControles;
  private readonly prng: Prng;
  private readonly cpu: [boolean, boolean];
  private readonly pedido: [NomeGolpe | null, NomeGolpe | null] = [null, null];
  /** tick do último pedido humano de cada lado: a CPU do lado cede `cedeS` depois dele */
  private readonly humano: [number, number] = [-Infinity, -Infinity];
  /** a foto do tick anterior: o estado de antes do choque, de onde sai a parcela de agressor */
  private anterior: Foto | null = null;
  private estado: EstadoControles = { barra: [0, 0], golpe: [null, null], ultimo: null, recusa: null }; // o 1º aoTick preenche

  /** `cpu`: que lados a CPU joga (o 2P, por padrão: ela cede quando o humano aperta as teclas do lado dele). */
  constructor(p: ParamsControles, semente: number, cpu: readonly [boolean, boolean] = [false, true]) {
    this.p = p;
    this.barra = [p.barra.inicial, p.barra.inicial];
    this.custos = { investida: p.investida.custo, bloqueio: p.bloqueio.custo, desvio: p.desvio.custo };
    this.prng = criarPrng((semente ^ SAL) >>> 0);
    this.cpu = [cpu[0], cpu[1]];
  }

  /** O jogador pediu o golpe (a tecla). Vale no próximo `aoTick`; um pedido por lado (o último ganha). */
  pedir(lado: Lado, golpe: NomeGolpe): void { this.pedido[lado] = golpe; }

  /** A rodada acabou: nenhum golpe em uso (o HUD não mostra o último para sempre). */
  encerrar(): void {
    if (this.estado.golpe[0] !== null || this.estado.golpe[1] !== null) this.estado = { ...this.estado, golpe: [null, null] };
  }

  definirCpu(lado: Lado, ligada: boolean): void { this.cpu[lado] = ligada; }
  cpuDo(lado: Lado): boolean { return this.cpu[lado]; }
  ver(): EstadoControles { return this.estado; }

  /** Antes do passo do tick da foto: enche a barra, junta as batidas dos fatos do passo anterior, decide e devolve os comandos. */
  aoTick(foto: Foto, fatos: readonly Fato[]): Comando[] {
    const { p } = this;
    for (const l of LADOS) if (foto.corpos[l].ativo) this.barra[l] = Math.min(1, this.barra[l] + p.barra.enchePorSegundo * foto.dt);
    for (const f of fatos) if (f.tipo === 'choque' && (f.a === 0 || f.a === 1) && (f.b === 0 || f.b === 1)) this.batida(f.a, f.b, this.anterior ?? foto);
    const cadencia = Math.max(1, Math.round(p.cpu.cadencia / foto.dt)), saida: Comando[] = [];
    for (const l of LADOS) {
      let golpe = this.pedido[l];
      this.pedido[l] = null;
      const humano = golpe !== null;
      if (humano) this.humano[l] = foto.tick;
      let ia: NomeGolpe | null = null;
      if (foto.tick % cadencia === 0 && this.cpu[l]) ia = decidirCpu(l, foto, this.barra[l], p, this.prng); // o sorteio sai com ou sem humano
      if (!humano && ia !== null && foto.tick - this.humano[l] > p.cpu.cedeS / foto.dt) golpe = ia;
      if (golpe !== null) saida.push(...this.iniciar(l, golpe, foto, humano));
    }
    this.estado = { ...this.estado, barra: [this.barra[0], this.barra[1]], golpe: [foto.corpos[0].golpe, foto.corpos[1].golpe] };
    this.anterior = foto;
    return saida;
  }

  /** +porBatida por batida, repartida pela parcela de agressor (quem vinha para cima do outro leva até 1,5×). */
  private batida(a: Lado, b: Lado, foto: Foto): void {
    const A = foto.corpos[a], B = foto.corpos[b];
    const dx = B.x - A.x, dz = B.z - A.z, d = Math.sqrt(dx * dx + dz * dz);
    const ca = d > 0 ? Math.max(0, (A.vx * dx + A.vz * dz) / d) : 0, cb = d > 0 ? Math.max(0, -(B.vx * dx + B.vz * dz) / d) : 0;
    const parcela = ca + cb > 1e-9 ? ca / (ca + cb) : 0.5;
    this.barra[a] = Math.min(1, this.barra[a] + this.p.barra.porBatida * (0.5 + parcela));
    this.barra[b] = Math.min(1, this.barra[b] + this.p.barra.porBatida * (1.5 - parcela));
  }

  private iniciar(lado: Lado, golpe: NomeGolpe, foto: Foto, humano: boolean): Comando[] {
    const me = foto.corpos[lado], custo = this.p[golpe].custo;
    const motivo = !golpeLigado(this.p, golpe) ? 'golpe desligado' : !me.ativo ? 'bey fora de jogo' : me.golpe !== null ? 'golpe em curso' : this.barra[lado] < custo - 1e-9 ? 'sem energia' : !foto.corpos[outro(lado)].ativo && golpe !== 'bloqueio' ? 'sem rival' : null;
    if (motivo !== null) {
      if (humano) this.estado = { ...this.estado, recusa: { lado, golpe, tick: foto.tick, motivo } };
      return [];
    }
    this.barra[lado] -= custo;
    this.estado = { ...this.estado, ultimo: { lado, golpe, tick: foto.tick } };
    return comandosDoGolpe(golpe, lado, foto, this.p);
  }
}
