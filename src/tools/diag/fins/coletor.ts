// claude---(diag-fins)
// O observador do giro (sim/observador-giro.ts) que monta, tick a tick, o orçamento de perda de giro de cada bey por fonte
// e os eventos de impacto. Só lê o mundo. Por tick e por corpo: giro antes do solver (pre), depois dele ('contatos'), depois do
// dano extra ('dano') e no fim do passo ('fim'); a soma dessas diferenças fecha exatamente em giro inicial − final.
//  - solver = Σ do bruto de cada ponto + devolução das regras + resíduo (o que a soma dos pontos não explica);
//  - ar: a mesma conta de aplicarArrasto (sim/contato-chao.ts), feita aqui só para separar; o que sobra do passo é o eixo.
import { dot, len, sub } from '../../../core/vec3.ts';
import { giro, omega, velocidadeNoPonto } from '../../../sim/corpo.ts';
import type { Corpo } from '../../../sim/corpo.ts';
import type { ContatosDoPasso } from '../../../sim/contatos-passo.ts';
import type { ContatoGiro, EtapaGiro, ObservadorGiro } from '../../../sim/observador-giro.ts';
import type { Mundo } from '../../../sim/mundo.ts';
import { RastreadorEventos } from './eventos.ts';
import { IMPACTO_MS, novoOrcamento, type Orcamento } from './tipos.ts';

const zeros = (n: number): number[] => new Array<number>(n).fill(0);
const somaEm = (v: number[], i: number, x: number): void => { v[i] = (v[i] as number) + x; };

export class Coletor implements ObservadorGiro {
  readonly orc: Orcamento[];
  readonly inicial: number[];
  readonly final: number[];
  readonly eventos: RastreadorEventos;
  private readonly s: number[]; // sinal do giro de lançamento de cada corpo
  private readonly ativo: boolean[];
  private readonly gPre: number[]; private readonly gC: number[]; private readonly gD: number[]; private readonly gAnt: number[];
  private readonly ar: number[]; private readonly gAr: number[];
  private readonly atribuido: number[]; private readonly bey: number[]; private readonly roubo: number[]; private readonly devBey: number[];
  private aproximacao = 0; private aproxCentros = 0;
  private evento: { perda: [number, number] } | null = null;

  private readonly dt: number; private readonly giroPonta: number | null; private readonly impactoMs: number;

  constructor(n: number, dt: number, giroPonta: number | null, impactoMs = IMPACTO_MS) {
    this.dt = dt; this.giroPonta = giroPonta; this.impactoMs = impactoMs;
    this.orc = Array.from({ length: n }, novoOrcamento);
    this.inicial = zeros(n); this.final = zeros(n); this.s = zeros(n).map(() => 1); this.ativo = new Array<boolean>(n).fill(false);
    this.gPre = zeros(n); this.gC = zeros(n); this.gD = zeros(n); this.gAnt = new Array<number>(n).fill(NaN);
    this.ar = zeros(n); this.gAr = zeros(n); this.atribuido = zeros(n); this.bey = zeros(n); this.roubo = zeros(n); this.devBey = zeros(n);
    this.eventos = new RastreadorEventos(dt);
  }

  pre(m: Mundo, coleta: ContatosDoPasso): void {
    m.corpos.forEach((c, i) => {
      this.ativo[i] = c.ativo;
      this.atribuido[i] = this.bey[i] = this.roubo[i] = this.devBey[i] = 0;
      if (!c.ativo) return;
      const g = giro(c);
      if (this.inicial[i] === 0) { this.inicial[i] = Math.abs(g); this.s[i] = g < 0 ? -1 : 1; }
      const ant = this.gAnt[i] as number;
      if (!Number.isNaN(ant)) (this.orc[i] as Orcamento).comandos += (this.s[i] as number) * (ant - g);
      this.gPre[i] = g;
    });
    this.aproximacao = this.aproxCentros = 0;
    for (const p of coleta.pares) {
      if (p.i !== 0 || p.j !== 1) continue;
      for (let k = p.inicio; k < p.fim; k++) {
        const { a, b, ponto, normal } = coleta.contatos[k]!;
        if (!b) continue;
        const vn = dot(sub(velocidadeNoPonto(a, sub(ponto, a.p)), velocidadeNoPonto(b, sub(ponto, b.p))), normal);
        if (-vn > this.aproximacao) this.aproximacao = -vn;
        const vc = -dot(sub(a.v, b.v), normal);
        if (vc > this.aproxCentros) this.aproxCentros = vc;
      }
    }
  }

  contato(c: ContatoGiro): void {
    this.somar(c.a, c.brutoA, c.devA, c.tipo);
    if (c.b >= 0) this.somar(c.b, c.brutoB, c.devB, c.tipo);
  }

  private somar(i: number, bruto: number, dev: number, tipo: ContatoGiro['tipo']): void {
    if (!this.ativo[i]) return;
    const s = this.s[i] as number, o = this.orc[i] as Orcamento, l = -s * bruto, d = -s * dev;
    somaEm(this.atribuido, i, l + d);
    if (tipo === 'bey') {
      if (l >= 0) somaEm(this.bey, i, l); else somaEm(this.roubo, i, -l);
      somaEm(this.devBey, i, d);
    } else if (tipo === 'ponta') {
      o.ponta += l;
      const devolvido = -d, pelaRegra = devolvido > 0 ? Math.min(devolvido, Math.max(0, l) * (1 - (this.giroPonta ?? 1))) : 0;
      o.devolucaoPonta -= pelaRegra;
      o.devolucaoHpSta -= devolvido - pelaRegra;
    } else o.outros += l;
  }

  etapa(nome: EtapaGiro, m: Mundo): void {
    if (nome === 'contatos') this.aoResolver(m);
    else if (nome === 'dano') this.aoDano(m);
    else this.aoFim(m);
  }

  private aoResolver(m: Mundo): void {
    m.corpos.forEach((c, i) => {
      if (!this.ativo[i]) return;
      const g = giro(c), o = this.orc[i] as Orcamento;
      this.gC[i] = g;
      o.residuo += (this.s[i] as number) * ((this.gPre[i] as number) - g) - (this.atribuido[i] as number);
    });
    const pp = m.ultimoPasso!.coleta.pares.find((p) => p.i === 0 && p.j === 1);
    let jn = 0;
    if (pp) for (let k = pp.inicio; k < pp.fim; k++) jn += m.ultimoPasso!.impulsos[k] as number;
    this.evento = null;
    let janela = false;
    if (jn > 0) {
      const r = (c: Corpo): number => Math.sqrt(c.p.x * c.p.x + c.p.z * c.p.z);
      const { evento, ticksDesdeInicio } = this.eventos.contato(m.tick, jn, this.aproximacao, this.aproxCentros, [r(m.corpos[0]!), r(m.corpos[1]!)]);
      this.evento = evento;
      janela = ticksDesdeInicio * this.dt * 1000 < this.impactoMs;
    }
    for (let i = 0; i < this.orc.length; i++) {
      const o = this.orc[i] as Orcamento;
      if (janela) o.impacto += this.bey[i] as number; else o.continuo += this.bey[i] as number;
      o.roubo -= this.roubo[i] as number;
      o.devolucaoPancada += this.devBey[i] as number;
      if (this.evento && i < 2) this.evento.perda[i] = (
        this.evento.perda[i] as number
      ) + (this.bey[i] as number) - (this.roubo[i] as number) + (this.devBey[i] as number);
    }
  }

  private aoDano(m: Mundo): void {
    m.corpos.forEach((c, i) => {
      if (!this.ativo[i]) return;
      const g = giro(c), s = this.s[i] as number, dano = s * ((this.gC[i] as number) - g);
      (this.orc[i] as Orcamento).danoExtra += dano;
      if (this.evento && i < 2) this.evento.perda[i] = (this.evento.perda[i] as number) + dano;
      this.gD[i] = g;
      const w = len(omega(c)), k = c.spec.ar.c;
      const f = k === 0 || w === 0 ? 1 : Math.max(0, 1 - (this.dt * k * Math.sqrt(w)) / c.spec.I3);
      this.gAr[i] = g * f;
      this.ar[i] = s * g * (1 - f);
    });
  }

  private aoFim(m: Mundo): void {
    m.corpos.forEach((c, i) => {
      if (!this.ativo[i]) return;
      const g = giro(c), o = this.orc[i] as Orcamento;
      o.ar += this.ar[i] as number;
      o.eixo += (this.s[i] as number) * ((this.gAr[i] as number) - g);
      this.gAnt[i] = g;
      this.final[i] = (this.s[i] as number) * g; // com sinal: o giro pode inverter (a soma das fontes fecha em inicial − final)
    });
  }

  /** Fecha o evento aberto no fim da batalha. */
  encerrar(): void { this.eventos.fechar(); }
}
