// claude---(diagnostico-batalhas)
// O coletor das métricas de ritmo e de tensão de UM duelo, separado do laço: o mesmo serve à bancada (rodada.ts) e à
// rodada da tela (tela.ts, que avança pelo `avancar` de src/tools/visao/batalha.ts). Só lê o mundo e os fatos.
import type { Fato } from '../../../sim/comandos.ts';
import { giro } from '../../../sim/corpo.ts';
import { fundoDaPonta, DT } from '../../../sim/mundo.ts';
import type { Mundo } from '../../../sim/mundo.ts';

/** golpe = choque com impulso normal ≥ isto (N·s); Δv ≈ J/m ≈ 0,1 m/s num bey de 40 g */
export const GOLPE = 0.004;
/** quase saiu: o centro passou deste raio (a tigela sobe para a parede) e voltou para dentro de VOLTOU sem sair, m */
const QUASE = 0.16, VOLTOU = 0.13;
/** a vantagem (giro relativo de 0 − de 1) só troca de lado depois de passar desta margem (histerese) */
const MARGEM_VIRADA = 0.05;

export interface Medida {
  a: string; b: string; semente: number; variante: string;
  /** s; null = bateu no teto */
  fim: number | null;
  /** 'saiu-parede' | 'saiu-saida' | 'sem-giro' | 'tombou' | 'relogio' | 'teto' | 'empate' */
  como: string;
  perdedor: number | null;
  /** s do 1º choque; null = nunca se tocaram */
  primeiro: number | null;
  /** impulso normal (o pedido, sem teto) do 1º choque e do último golpe antes do fim, N·s */
  j1: number | null; jUltimo: number | null;
  choques: number; golpes: number;
  /** maior |v| horizontal nos 100 ms depois do 1º choque, m/s */
  vDepois: number | null;
  /** maior voo (fundo da ponta acima do chão) nos 300 ms depois do 1º choque, mm */
  subida: number | null;
  giroFim: [number, number];
  /** fração do tempo com os centros a menos de 6 cm */
  perto: number;
  /** trocas de lado da vantagem de giro, depois do 1º choque */
  viradas: number;
  /** vezes que um bey passou de 16 cm do centro e voltou a 13 cm sem sair */
  quase: number;
  /** maior intervalo sem golpe (do lançamento ao fim), s; e do último golpe ao fim, s */
  maiorVazio: number; finalMorto: number | null;
}

export class Coletor {
  private primeiro: number | null = null; private j1: number | null = null; private jUltimo: number | null = null; private tUltimo = 0;
  private choques = 0; private golpes = 0; private perto = 0; private viradas = 0; private lado = 0; private quase = 0; private maiorVazio = 0;
  private vDepois: number | null = null; private subida: number | null = null;
  private readonly w0: number[] = []; private readonly longe = [false, false];

  /** Depois de cada passo, com os fatos dele. */
  observar(m: Mundo, novos: readonly Fato[]): void {
    const t = m.tick * DT;
    if (m.tick === 1) m.corpos.forEach((c) => this.w0.push(Math.abs(giro(c))));
    for (const f of novos) {
      if (f.tipo !== 'choque') continue;
      const j = f.impulsoLivre ?? f.impulso;
      this.choques++;
      if (j >= GOLPE) { this.golpes++; this.maiorVazio = Math.max(this.maiorVazio, t - this.tUltimo); this.tUltimo = t; this.jUltimo = j; }
      if (this.primeiro === null) { this.primeiro = t; this.j1 = j; this.vDepois = 0; this.subida = 0; }
    }
    const [c0, c1] = m.corpos;
    if (c0 && c1 && c0.ativo && c1.ativo) {
      if (Math.hypot(c0.p.x - c1.p.x, c0.p.z - c1.p.z) < 0.06) this.perto++;
      const d = Math.abs(giro(c0)) / (this.w0[0] || 1) - Math.abs(giro(c1)) / (this.w0[1] || 1);
      const agora = d > MARGEM_VIRADA ? 1 : d < -MARGEM_VIRADA ? -1 : this.lado;
      if (this.primeiro !== null && this.lado !== 0 && agora !== this.lado) this.viradas++;
      this.lado = agora;
    }
    m.corpos.forEach((c, i) => {
      if (!c.ativo) return;
      const r = Math.hypot(c.p.x, c.p.z);
      if (r > QUASE) this.longe[i] = true;
      else if (this.longe[i] && r < VOLTOU) { this.longe[i] = false; this.quase++; }
      if (this.primeiro === null) return;
      const dt = t - this.primeiro;
      if (dt <= 0.1) this.vDepois = Math.max(this.vDepois!, Math.hypot(c.v.x, c.v.z));
      if (dt <= 0.3) this.subida = Math.max(this.subida!, (fundoDaPonta(c).y - m.chao.altura(c.p.x, c.p.z)) * 1000);
    });
  }

  /** Fecha a medida: `fim` em s (null = teto), `como` e o perdedor já decididos pelo laço. */
  fechar(m: Mundo, base: Pick<Medida, 'a' | 'b' | 'semente' | 'variante' | 'fim' | 'como' | 'perdedor'>): Medida {
    const tFim = m.tick * DT;
    const giroFim = m.corpos.map((c, i) => Math.abs(giro(c)) / (this.w0[i] || 1)) as [number, number];
    return {
      ...base, primeiro: this.primeiro, j1: this.j1, jUltimo: this.jUltimo, choques: this.choques, golpes: this.golpes, vDepois: this.vDepois,
      subida: this.subida, giroFim, perto: (this.perto * DT) / Math.max(tFim, DT), viradas: this.viradas, quase: this.quase,
      maiorVazio: Math.max(this.maiorVazio, tFim - this.tUltimo), finalMorto: this.golpes ? tFim - this.tUltimo : null,
    };
  }
}

/** Como a rodada acabou, pelo fato de eliminação no tick do resultado ('relogio' se não houve eliminação). */
export function comoAcabou(fatos: readonly Fato[], tick: number, empate: boolean): string {
  if (empate) return 'empate';
  const f = fatos.find((x) => x.tick === tick && (x.tipo === 'saiu' || x.tipo === 'parou'));
  if (f?.tipo === 'saiu') return f.saida === null ? 'saiu-parede' : 'saiu-saida';
  if (f?.tipo === 'parou') return f.motivo;
  return 'relogio';
}
