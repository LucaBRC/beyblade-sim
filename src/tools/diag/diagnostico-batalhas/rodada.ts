// claude---(diagnostico-batalhas)
// Um duelo com métricas de ritmo e de tensão: quando sai o 1º choque, quantos golpes, a velocidade logo depois, como
// acaba, quantas vezes a vantagem de giro troca de lado, quantas vezes alguém quase sai, e o tempo morto. O mundo é
// montado como em bancada/duelo.ts e visao/batalha.ts (mesma ordem do PRNG), com o Ajuste da variante (variantes.ts).
import { criarPrng } from '../../../core/prng.ts';
import { resultadoDaRodada } from '../../../game/placar.ts';
import type { Fato } from '../../../sim/comandos.ts';
import { giro } from '../../../sim/corpo.ts';
import { criarMundo, enfileirar, fundoDaPonta, passo, DT } from '../../../sim/mundo.ts';
import type { Bancada } from '../../bancada/duelo.ts';
import { lancamento, perturbar } from '../../bancada/lancamentos.ts';
import type { Ajuste } from './variantes.ts';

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
  /** 'saiu-parede' | 'saiu-saida' | 'sem-giro' | 'tombou' | 'teto' | 'empate' */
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

export function medirDuelo(banc0: Bancada, a: string, b: string, semente: number, nome: string, aj: Ajuste, tetoS: number): Medida {
  const banc = aj.banc(banc0);
  const specs = [aj.spec(banc.spec(a)), aj.spec(banc.spec(b))] as const;
  const m = criarMundo({ chao: banc.chao, beys: specs, semente, materiais: banc.materiais, arena: banc.arena, arcade: aj.regras });
  const prng = criarPrng(semente);
  ([0, 1] as const).forEach((lado) => {
    const p = perturbar(lancamento(specs[lado], lado, 'normal', banc.omegaLancador), prng);
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: lado, params: aj.lancar ? aj.lancar(p) : p });
  });
  const fatos: Fato[] = [];
  let primeiro: number | null = null, j1: number | null = null, jUltimo: number | null = null, tUltimo = 0;
  let choques = 0, golpes = 0, perto = 0, viradas = 0, lado = 0, quase = 0, maiorVazio = 0;
  let vDepois: number | null = null, subida: number | null = null;
  const w0: number[] = [], longe = [false, false];
  const teto = Math.round(tetoS / DT);
  let res = null;
  while (m.tick < teto && !res) {
    aj.antes?.(m);
    const novos = passo(m);
    const t = m.tick * DT;
    if (m.tick === 1) m.corpos.forEach((c) => w0.push(Math.abs(giro(c))));
    for (const f of novos) {
      fatos.push(f);
      if (f.tipo !== 'choque') continue;
      const j = f.impulsoLivre ?? f.impulso;
      choques++;
      if (j >= GOLPE) { golpes++; maiorVazio = Math.max(maiorVazio, t - tUltimo); tUltimo = t; jUltimo = j; }
      if (primeiro === null) { primeiro = t; j1 = j; vDepois = 0; subida = 0; }
    }
    const [c0, c1] = m.corpos as [(typeof m.corpos)[0], (typeof m.corpos)[0]];
    if (c0.ativo && c1.ativo) {
      if (Math.hypot(c0.p.x - c1.p.x, c0.p.z - c1.p.z) < 0.06) perto++;
      const d = Math.abs(giro(c0)) / (w0[0] || 1) - Math.abs(giro(c1)) / (w0[1] || 1);
      const agora = d > MARGEM_VIRADA ? 1 : d < -MARGEM_VIRADA ? -1 : lado;
      if (primeiro !== null && lado !== 0 && agora !== lado) viradas++;
      lado = agora;
    }
    m.corpos.forEach((c, i) => {
      if (!c.ativo) return;
      const r = Math.hypot(c.p.x, c.p.z);
      if (r > QUASE) longe[i] = true;
      else if (longe[i] && r < VOLTOU) { longe[i] = false; quase++; }
      if (primeiro === null) return;
      const dt = t - primeiro;
      if (dt <= 0.1) vDepois = Math.max(vDepois!, Math.hypot(c.v.x, c.v.z));
      if (dt <= 0.3) subida = Math.max(subida!, (fundoDaPonta(c).y - m.chao.altura(c.p.x, c.p.z)) * 1000);
    });
    if (novos.some((f) => f.tipo === 'saiu' || f.tipo === 'parou')) res = resultadoDaRodada(fatos, banc.regras);
  }
  let como = 'teto', perdedor: number | null = null;
  if (res) {
    const f = fatos.find((x) => x.tick === res!.tick && (x.tipo === 'saiu' || x.tipo === 'parou'));
    if (res.finalizacao === 'empate') como = 'empate';
    else if (f?.tipo === 'saiu') como = f.saida === null ? 'saiu-parede' : 'saiu-saida';
    else if (f?.tipo === 'parou') como = f.motivo;
    perdedor = res.vencedor === null ? null : res.vencedor === 0 ? 1 : 0;
  }
  const tFim = m.tick * DT;
  maiorVazio = Math.max(maiorVazio, tFim - tUltimo);
  const giroFim = m.corpos.map((c, i) => Math.abs(giro(c)) / (w0[i] || 1)) as [number, number];
  return {
    a, b, semente, variante: nome, fim: res ? res.tick * DT : null, como, perdedor, primeiro, j1, jUltimo, choques, golpes, vDepois, subida, giroFim,
    perto: (perto * DT) / Math.max(tFim, DT), viradas, quase, maiorVazio, finalMorto: golpes ? tFim - tUltimo : null,
  };
}
