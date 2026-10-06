// claude---(diag-rf)
// Orçamento por região do BB-10 (pelo raio do fundo da ponta): onde a ponta toca, quanto impulso de atrito e
// de normal ela dá em r̂ e t̂, e de que lado do eixo está a borda que toca (fora: deslocamento com r̂ > 0).
// Perfil medido no chão compilado (passo da grade 1 mm): centro plano até 92 mm, rampa de ~0,19 até 121 mm,
// Tornado Ridge de 122 a 128 mm (flanco de dentro com normal radial −0,73, de fora +0,46), rampa depois.

import { DT } from '../../sim/mundo.ts';
import type { Tick } from './rastro.ts';

export const REGIOES = [
  { nome: 'centro', de: 0, ate: 0.092 },
  { nome: 'rampa', de: 0.092, ate: 0.1215 },
  { nome: 'crista', de: 0.1215, ate: 0.129 },
  { nome: 'fora', de: 0.129, ate: Infinity },
] as const;

const f = (x: number, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : String(x));
const soma = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

export function porRegiao(ticks: readonly Tick[], massa: number): string[] {
  const linhas = ['regiões (fundo da ponta). Δv em m/s = Σimpulso/m; L_orb em mg·m²/s; "fora/dentro" = lado da borda que toca'];
  for (const g of REGIOES) {
    const ks = ticks.filter((k) => k.fundo.r >= g.de && k.fundo.r < g.ate);
    if (!ks.length) continue;
    const toca = ks.filter((k) => k.ponta && k.ponta.imp.jn > 0);
    const P = toca.map((k) => k.ponta!);
    const r = (k: Tick) => Math.hypot(k.p.x, k.p.z);
    const fora = toca.filter((k) => k.ponta!.desloc.r > 0), dentro = toca.filter((k) => k.ponta!.desloc.r <= 0);
    const dvt = (xs: readonly Tick[]) => soma(xs.map((k) => k.ponta!.JtRT.t)) / massa;
    linhas.push(`  ${g.nome}: ${ks.length} ticks (${f((100 * ks.length) / ticks.length, 0)}%), ponta toca em ${f((100 * toca.length) / ks.length, 0)}% ` +
      `(N médio ${f(soma(P.map((p) => p.imp.jn)) / (P.length || 1) / DT, 2)} N, máx ${f(Math.max(0, ...P.map((p) => p.imp.jn / DT)), 1)} N); ` +
      `atrito Δv_r ${f(soma(P.map((p) => p.JtRT.r)) / massa, 2)}, Δv_t ${f(dvt(toca), 2)} ` +
      `[borda fora ${fora.length} ticks Δv_t ${f(dvt(fora), 2)} | dentro ${dentro.length} ticks Δv_t ${f(dvt(dentro), 2)}]; ` +
      `normal Δv_r ${f(soma(P.map((p) => p.JnRT.r)) / massa, 2)}, Δv_t ${f(soma(P.map((p) => p.JnRT.t)) / massa, 3)}; ` +
      `ΔL_orb atrito ${f(soma(toca.map((k) => r(k) * k.ponta!.JtRT.t)) * 1e6, 0)}, normal ${f(soma(toca.map((k) => r(k) * k.ponta!.JnRT.t)) * 1e6, 0)}; ` +
      `penetração com contato: modelo máx ${
        f(Math.max(0, ...toca.map((k) => k.penModelo)) * 1000, 2)
      } mm, real máx ${f(Math.max(0, ...toca.map((k) => k.penReal)) * 1000, 2)} mm; ` +
      `sem contato no modelo mas o disco dentro do chão > 0,1 mm: ${ks.filter((k) => !(k.ponta && k.ponta.imp.jn > 0) && k.penReal > 1e-4).length} ticks; ` +
      `incl. c/ normal média ${f((soma(ks.map((k) => k.incNormal)) / ks.length) * (180 / Math.PI), 1)}°`);
  }
  return linhas;
}
