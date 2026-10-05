// claude---(diagnostico-batalhas)
// Um duelo com métricas de ritmo: quando sai o 1º choque, quantos golpes, a velocidade logo depois, como acaba.
// Variantes: 'pura' (a bancada: sem arcade), 'batalha' (o que a tela roda: data/arcade.ts + tuning) e 'f75' (só o teto
// de força a 75 N). Só leitura do sim: o mundo é montado como em bancada/duelo.ts e visao/batalha.ts.
import type { Dados } from '../../../content/carregar.ts';
import { compilarArcade, comArcade } from '../../../content/compilar-arcade.ts';
import { criarPrng } from '../../../core/prng.ts';
import { resultadoDaRodada } from '../../../game/placar.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import type { Fato } from '../../../sim/comandos.ts';
import { giro } from '../../../sim/corpo.ts';
import { criarMundo, enfileirar, fundoDaPonta, passo, DT } from '../../../sim/mundo.ts';
import type { RegrasArcade } from '../../../sim/arcade.ts';
import type { Bancada } from '../../bancada/duelo.ts';
import { lancamento, perturbar } from '../../bancada/lancamentos.ts';

export type Variante = 'pura' | 'batalha' | 'f75';

/** golpe = choque com impulso normal ≥ isto (N·s); Δv ≈ J/m ≈ 0,1 m/s num bey de 40 g */
export const GOLPE = 0.004;

export interface Medida {
  a: string; b: string; semente: number; variante: Variante;
  /** s; null = bateu no teto */
  fim: number | null;
  /** 'saiu-parede' | 'saiu-saida' | 'sem-giro' | 'tombou' | 'teto' | 'empate' */
  como: string;
  /** quem foi eliminado: 0, 1 ou null */
  perdedor: number | null;
  /** s do 1º choque; null = nunca se tocaram */
  primeiro: number | null;
  /** impulso normal (o pedido, sem teto, se houver) do 1º choque, N·s */
  j1: number | null;
  /** fatos 'choque' até o fim e os ≥ GOLPE */
  choques: number; golpes: number;
  /** maior |v| horizontal de cada bey nos 100 ms depois do 1º choque, m/s */
  vDepois: [number, number] | null;
  /** maior voo (fundo da ponta acima do chão sob o centro), nos 300 ms depois do 1º choque, mm */
  subida: number | null;
  /** giro de cada um no fim / giro do lançamento */
  giroFim: [number, number];
  /** fração do tempo com os centros a menos de 6 cm (perto o bastante para trocar golpes) */
  perto: number;
}

function regrasDa(dados: Dados, v: Variante): { regras: Partial<RegrasArcade>; ar: (s: BeySpec) => BeySpec } {
  if (v === 'pura') return { regras: {}, ar: (s) => s };
  if (v === 'f75') return { regras: { forcaChoque: 75 }, ar: (s) => s };
  const a = compilarArcade(dados);
  return { regras: a.regras, ar: (s) => comArcade(s, a) };
}

export function medirDuelo(dados: Dados, banc: Bancada, a: string, b: string, semente: number, v: Variante, tetoS: number): Medida {
  const { regras, ar } = regrasDa(dados, v);
  const specs = [ar(banc.spec(a)), ar(banc.spec(b))] as const;
  const m = criarMundo({ chao: banc.chao, beys: specs, semente, materiais: banc.materiais, arena: banc.arena, arcade: regras });
  const prng = criarPrng(semente);
  // a mesma ordem de bancada/duelo.ts (comandosDeLancamento) e de visao/batalha.ts
  ([0, 1] as const).forEach((lado) =>
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: lado, params: perturbar(lancamento(specs[lado], lado, 'normal', banc.omegaLancador), prng) }));
  const fatos: Fato[] = [];
  let primeiro: number | null = null, j1: number | null = null, choques = 0, golpes = 0, perto = 0;
  let vDepois: [number, number] | null = null, subida: number | null = null;
  const w0: number[] = [];
  const teto = Math.round(tetoS / DT);
  let res = null;
  while (m.tick < teto && !res) {
    const novos = passo(m);
    if (m.tick === 1) m.corpos.forEach((c) => w0.push(Math.abs(giro(c))));
    for (const f of novos) {
      fatos.push(f);
      if (f.tipo !== 'choque') continue;
      const j = f.impulsoLivre ?? f.impulso;
      choques++;
      if (j >= GOLPE) golpes++;
      if (primeiro === null) { primeiro = f.tick * DT; j1 = j; vDepois = [0, 0]; subida = 0; }
    }
    const [c0, c1] = m.corpos;
    if (c0!.ativo && c1!.ativo && Math.hypot(c0!.p.x - c1!.p.x, c0!.p.z - c1!.p.z) < 0.06) perto++;
    if (primeiro !== null && vDepois && subida !== null) {
      const dt = m.tick * DT - primeiro;
      m.corpos.forEach((c, i) => {
        if (dt <= 0.1) vDepois![i] = Math.max(vDepois![i]!, Math.hypot(c.v.x, c.v.z));
        if (dt <= 0.3 && c.ativo) subida = Math.max(subida!, (fundoDaPonta(c).y - m.chao.altura(c.p.x, c.p.z)) * 1000);
      });
    }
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
  const giroFim = m.corpos.map((c, i) => Math.abs(giro(c)) / (w0[i] || 1)) as [number, number];
  return { a, b, semente, variante: v, fim: res ? res.tick * DT : null, como, perdedor, primeiro, j1, choques, golpes, vDepois, subida, giroFim, perto: (perto * DT) / Math.max(m.tick * DT, DT) };
}
