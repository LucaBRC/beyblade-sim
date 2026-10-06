// claude---(controles-manuais)
// Os golpes manuais do modo Arcade, como no beyblade-arena (acervo/planos/inspiracao-arena-duracao-jogo.md §3): uma barra de energia
// por lado (enche com o tempo e com as batidas), um golpe por vez (Investida, Bloqueio, Desvio), cada um com custo de barra. O
// jogador pede o golpe (`pedir`, ao apertar a tecla) ou a CPU decide (cpu.ts); o `aoTick`, chamado antes de cada passo, devolve os
// comandos do sim (golpes.ts) com o tick do mundo: é isso que vai para o replay. Tudo avança por tick, em função só da foto, dos
// fatos e da semente (nunca do relógio ou do quadro): a mesma rodada com a mesma semente e os mesmos pedidos repete.
import { criarPrng, type Prng } from '../core/prng.ts';
import type { Comando, Fato, NomeGolpe } from '../sim/comandos.ts';
import { decidirCpu } from './cpu.ts';
import { cadenciaEsperta, nivelDaCpu } from './cpu-esperta.ts'; // claude---(cpu-esperta)
import { golpeLigado, type EstadoControles, type Foto, type Lado, type ParamsControles } from './controles-tipos.ts';
import { comandosDoGolpe } from './golpes.ts';
import { avancarInvestida, prepararInvestida, type EstadoInvestida } from './investida.ts'; // claude---(controles-manuais) a Investida em fases
import { tentarToque } from './investida-toque.ts'; // claude---(batalha-ativa)
import { impulsoDeOrbita, type Sentido } from './orbita.ts'; // claude---(batalha-ativa)
import { cpuEspecial, cpuToca, sentidoDaCpu } from './cpu-ativa.ts'; // claude---(batalha-ativa)
import { motivoSemEspecial, paramsDoEspecial } from './investida-especial.ts'; // claude---(batalha-ativa)

const LADOS: readonly Lado[] = [0, 1];
const outro = (l: Lado): Lado => (l === 0 ? 1 : 0);
/** semente da CPU = a da rodada misturada com uma constante: o PRNG do mundo não é tocado (o hash dele não depende da CPU) */
const SAL = 0x9e3779b9;

export class Controles {
  readonly barra: [number, number];
  /** o custo de barra de cada golpe (o HUD marca na barra) */
  readonly custos: Readonly<Partial<Record<NomeGolpe, number>>>; // claude---(gameplay-v2) só os golpes ligados
  private readonly p: ParamsControles;
  private readonly prng: Prng;
  private readonly cpu: [boolean, boolean];
  private readonly pedido: [NomeGolpe | null, NomeGolpe | null] = [null, null];
  /** tick do último pedido humano de cada lado: a CPU do lado cede `cedeS` depois dele */
  private readonly humano: [number, number] = [-Infinity, -Infinity];
  /** a foto do tick anterior: o estado de antes do choque, de onde sai a parcela de agressor */
  private anterior: Foto | null = null;
  /** a Investida em fases de cada lado (investida.ts); null = fora dela */
  private readonly inv: [EstadoInvestida | null, EstadoInvestida | null] = [null, null];
  /** claude---(batalha-ativa) o toque pedido (tecla A) e o sentido do Inclinar segurado, por lado */
  private readonly toque: [boolean, boolean] = [false, false];
  private readonly seguro: [Sentido, Sentido] = [0, 0];
  private readonly especial: [boolean, boolean] = [false, false]; // o Especial pedido (tecla P)
  // o 1º aoTick preenche
  private estado: EstadoControles = {
    barra: [0, 0], golpe: [null, null], fase: [null, null], mira: [null, null], investidaFim: null, ultimo: null, recusa: null
  };

  /** `cpu`: que lados a CPU joga (o 2P, por padrão: ela cede quando o humano aperta as teclas do lado dele). */
  constructor(p: ParamsControles, semente: number, cpu: readonly [boolean, boolean] = [false, true]) {
    this.p = p;
    const inicial = p.barra.vazia >= 0.5 ? 0 : p.barra.inicial; // claude---(batalha-ativa) toggle: a barra começa vazia
    this.barra = [inicial, inicial];
    this.custos = Object.fromEntries((['investida', 'bloqueio', 'desvio'] as const).filter((g) => golpeLigado(p, g)).map((g) => [g, p[g].custo]));
    this.prng = criarPrng((semente ^ SAL) >>> 0);
    this.cpu = [cpu[0], cpu[1]];
  }

  /** O jogador pediu o golpe (a tecla). Vale no próximo `aoTick`; um pedido por lado (o último ganha). */
  pedir(lado: Lado, golpe: NomeGolpe): void { this.pedido[lado] = golpe; }

  /** claude---(batalha-ativa) O jogador pediu o toque da estocada (Investida em duas fases). Vale no próximo `aoTick`. */
  corrigir(lado: Lado): void { this.toque[lado] = true; }
  /** claude---(batalha-ativa) O jogador pediu o Especial (proposta D). Vale no próximo `aoTick`. */
  pedirEspecial(lado: Lado): void { this.especial[lado] = true; }
  /** claude---(batalha-ativa) O Inclinar: o sentido segurado (-1 centro, +1 borda, 0 solto). */
  inclinar(lado: Lado, sentido: Sentido): void { this.seguro[lado] = sentido; }

  /** A rodada acabou: nenhum golpe em uso (o HUD não mostra o último para sempre). */
  encerrar(): void {
    this.inv[0] = this.inv[1] = null; this.seguro[0] = this.seguro[1] = 0; // claude---(batalha-ativa) solta o Inclinar
    if (this.estado.golpe[0] !== null || this.estado.golpe[1] !== null) this.estado = {
      ...this.estado, golpe: [null, null], fase: [null, null], mira: [null, null]
    };
  }

  definirCpu(lado: Lado, ligada: boolean): void { this.cpu[lado] = ligada; }
  cpuDo(lado: Lado): boolean { return this.cpu[lado]; }
  ver(): EstadoControles { return this.estado; }

  /** Antes do passo do tick da foto: enche a barra, junta as batidas dos fatos do passo anterior, decide e devolve os comandos. */
  aoTick(foto: Foto, fatos: readonly Fato[]): Comando[] {
    const { p } = this;
    for (const l of LADOS) if (foto.corpos[l].ativo) this.barra[l] = Math.min(1, this.barra[l] + p.barra.enchePorSegundo * foto.dt);
    for (const f of fatos) if (f.tipo === 'choque' && (f.a === 0 || f.a === 1) && (f.b === 0 || f.b === 1)) this.batida(f.a, f.b, this.anterior ?? foto);
    // claude---(cpu-esperta) a cadência é o tempo de reação do nível
    const cadencia = Math.max(1, Math.round((nivelDaCpu(p.cpu) > 0 ? cadenciaEsperta(p.cpu) : p.cpu.cadencia) / foto.dt)), saida: Comando[] = [];
    for (const l of LADOS) { // claude---(controles-manuais) as fases da Investida avançam antes dos pedidos do tick
      let e = this.inv[l];
      const humanoToca = this.toque[l]; this.toque[l] = false; // um pedido fora da Investida não fica guardado
      if (!e) continue;
      // claude---(batalha-ativa) o toque: pedido do jogador ou da CPU, depois da reação
      if (humanoToca || (this.cpu[l] && foto.tick - this.humano[l] > p.cpu.cedeS / foto.dt && cpuToca(e, foto, cadencia))) {
        const t = tentarToque(e, l, foto, p.investida, this.barra[l]);
        if ('motivo' in t) {
          if (humanoToca) this.estado = { ...this.estado, recusa: { lado: l, golpe: 'investida', tick: foto.tick, motivo: `toque: ${t.motivo}` } };
        }
        else { this.barra[l] -= t.custo; e = this.inv[l] = t.estado; saida.push(...t.comandos); }
      }
      const pe = e.especial ? paramsDoEspecial(p) : p; // claude---(batalha-ativa) o Especial roda o mesmo ciclo com os números dele
      const passo = avancarInvestida(e, l, foto, fatos, pe.investida, pe);
      this.inv[l] = passo.estado;
      saida.push(...passo.comandos);
      if (passo.acertou !== null) this.estado = { ...this.estado, investidaFim: { lado: l, tick: foto.tick, acertou: passo.acertou } };
    }
    for (const l of LADOS) { // claude---(batalha-ativa) o Inclinar: o jogador segura a tecla; a CPU, se ninguém segura, vai para o centro quando está na borda
      const sentido = this.seguro[l] !== 0 ? this.seguro[l] : this.cpu[l] && foto.tick - this.humano[l] > p.cpu.cedeS / foto.dt ? sentidoDaCpu(l, foto, p) : 0;
      if (this.seguro[l] !== 0) this.humano[l] = foto.tick;
      const orb = impulsoDeOrbita(l, sentido, foto, p);
      if (orb) saida.push(orb);
    }
    for (const l of LADOS) { // claude---(batalha-ativa) o Especial: pedido do jogador ou política da CPU (sem sorteio); gasta giro, não barra
      const humanoEsp = this.especial[l]; this.especial[l] = false;
      const cpuEsp = !humanoEsp && this.cpu[
        l
      ] && foto.tick % cadencia === 0 && foto.tick - this.humano[l] > p.cpu.cedeS / foto.dt && this.inv[l] === null && cpuEspecial(
        l, foto, this.barra[l], p, this.inv[l === 0 ? 1 : 0]?.fase ?? null
      );
      if (humanoEsp || cpuEsp) saida.push(...this.iniciarEspecial(l, foto, humanoEsp));
    }
    for (const l of LADOS) {
      let golpe = this.pedido[l];
      this.pedido[l] = null;
      const humano = golpe !== null;
      if (humano) this.humano[l] = foto.tick;
      let ia: NomeGolpe | null = null;
      // o sorteio sai com ou sem humano; claude---(cpu-esperta) as fases
      if (foto.tick % cadencia === 0 && this.cpu[l]) ia = decidirCpu(
        l, foto, this.barra[l], p, this.prng, [this.inv[0]?.fase ?? null, this.inv[1]?.fase ?? null]
      );
      if (!humano && ia !== null && foto.tick - this.humano[l] > p.cpu.cedeS / foto.dt) golpe = ia;
      if (golpe !== null) saida.push(...this.iniciar(l, golpe, foto, humano));
    }
    // claude---(controles-manuais) a preparação ainda não tem janela no sim
    const golpe = (l: Lado): NomeGolpe | null => foto.corpos[l].golpe ?? (this.inv[l] ? 'investida' : null);
    this.estado = {
      ...this.estado, barra: [this.barra[0], this.barra[1]], golpe: [golpe(0), golpe(1)], fase: [this.inv[0]?.fase ?? null, this.inv[1]?.fase ?? null],
      mira: [this.inv[0]?.mira ?? null, this.inv[1]?.mira ?? null]
    };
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

  /** claude---(batalha-ativa) O Especial: a Investida com os números dele; a barra só precisa estar cheia, não é gasta. */
  private iniciarEspecial(lado: Lado, foto: Foto, humano: boolean): Comando[] {
    const me = foto.corpos[lado], cheia = motivoSemEspecial(me, this.barra[lado], this.p);
    const motivo = cheia ?? (
      !me.ativo ? 'bey fora de jogo' : me.golpe !== null || this.inv[lado] !== null ? 'golpe em curso' : !foto.corpos[outro(lado)].ativo ? 'sem rival' : null
    );
    if (motivo !== null) {
      if (humano) this.estado = { ...this.estado, recusa: { lado, golpe: 'investida', tick: foto.tick, motivo: `Especial: ${motivo}` } }; return [];
    }
    this.estado = { ...this.estado, ultimo: { lado, golpe: 'investida', tick: foto.tick } };
    this.inv[lado] = { ...prepararInvestida(lado, foto, paramsDoEspecial(this.p).investida), especial: true };
    return [];
  }

  private iniciar(lado: Lado, golpe: NomeGolpe, foto: Foto, humano: boolean): Comando[] {
    const me = foto.corpos[lado], custo = this.p[golpe].custo;
    const motivo = !golpeLigado(
      this.p, golpe
    ) ? 'golpe desligado' : !me.ativo ? 'bey fora de jogo' : me.golpe !== null || this.inv[
      lado
    ] !== null ? 'golpe em curso' : this.barra[lado] < custo - 1e-9 ? 'sem energia' : !foto.corpos[
      outro(lado)
    ].ativo && golpe !== 'bloqueio' ? 'sem rival' : null;
    if (motivo !== null) {
      if (humano) this.estado = { ...this.estado, recusa: { lado, golpe, tick: foto.tick, motivo } };
      return [];
    }
    this.barra[lado] -= custo;
    this.estado = { ...this.estado, ultimo: { lado, golpe, tick: foto.tick } };
    // claude---(controles-manuais) a preparação não manda nada ao sim
    if (golpe === 'investida') { this.inv[lado] = prepararInvestida(lado, foto, this.p.investida); return []; }
    return comandosDoGolpe(golpe, lado, foto, this.p);
  }
}
