// claude---(arcade-batalha)
// Protótipo OFFLINE do burst do Arcade (camada de jogo, sem física de encaixe): lê o JSON do medir.ts e aplica sobre os choques um
// medidor de pressão por lado. Nada entra no sim nem no hash; é só a conta que o `src/game/burst.ts` faria.
//   golpe = choques a menos de 0,15 s; força S = Σ impulso sem teto (N·s) do golpe
//   M_i += S · ATK_outro ÷ DEF_i ÷ LIMIAR   (soma de + − × ÷, determinístico)      M_i −= RECUPERA · dt (piso 0)
//   M_i ≥ 1 → burst do lado i: a rodada acaba ali, 2 pontos para o outro (se acontecer antes do fim natural)
// Uso: node src/tools/diag/arcade-batalha/burst.ts <saida.json> [estadio=bb10]
import { readFileSync } from 'node:fs';
import type { Medida } from './duelo.ts';

const [arq = 'arcade-batalha.json', estadio = 'bb10'] = process.argv.slice(2);
const todos = (JSON.parse(readFileSync(arq, 'utf8')) as Medida[]).filter((m) => m.estadio === estadio);
const q = (v: number[], p: number): number => { const s = [...v].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))] ?? NaN; };

interface Golpe { readonly t: number; readonly s: readonly [number, number] } // s[i]: o que o lado i recebeu
const golpesDe = (m: Medida): Golpe[] => {
  const g: { t: number; s: [number, number] }[] = [];
  for (const [t, livre, , a, b] of m.impulsos) {
    const ult = g[g.length - 1];
    const alvo = ult && t - ult.t < 0.15 ? ult : (g.push({ t, s: [0, 0] }), g[g.length - 1]!);
    alvo.s[a] = (alvo.s[a] ?? 0) + livre * m.atributos[b]!.atk / m.atributos[a]!.def; // o lado `a` leva o ataque de `b` ÷ a defesa dele
    alvo.s[b] = (alvo.s[b] ?? 0) + livre * m.atributos[a]!.atk / m.atributos[b]!.def;
  }
  return g;
};
const brutos = todos.map((m) => ({ m, g: golpesDe(m) }));

/** o 1º burst do duelo: { lado que estourou, s } ou null */
function burst(g: Golpe[], limiar: number, recupera: number): { lado: 0 | 1; t: number } | null {
  const M = [0, 0]; let t0 = 0;
  for (const x of g) {
    for (const i of [0, 1] as const) { M[i] = Math.max(0, M[i]! - recupera * (x.t - t0)) + x.s[i] / limiar; if (M[i]! >= 1) return { lado: i, t: x.t }; }
    t0 = x.t;
  }
  return null;
}
const sSoma = brutos.flatMap(({ g }) => g.map((x) => x.s[0] + x.s[1]));
console.log(
  `${estadio}: ${todos.length} duelos, ${sSoma.length} golpes; pressão por golpe (Σ dos dois lados, N·s ÷ DEF × ATK) p50 ${
    q(sSoma, 0.5).toFixed(3)
  } p90 ${q(sSoma, 0.9).toFixed(3)} máx ${
    Math.max(...sSoma).toFixed(3)
  }`
);
console.log(
  '\nlimiar · recupera/s → burst % dos duelos · t p50 do burst (s) · fim natural veio antes % · % dos bursts em que o estourado NÃO era o perdedor natural'
);
for (const limiar of [0.6, 0.9, 1.2, 1.6, 2.2]) for (const rec of [0, 0.1, 0.2]) {
  let n = 0, antes = 0, muda = 0; const ts: number[] = [];
  for (const { m, g } of brutos) {
    const b = burst(g, limiar, rec);
    if (!b) continue;
    if (b.t >= m.duracao) { antes++; continue; } // o fim natural veio primeiro
    n++; ts.push(b.t);
    const perdeu = (1 - b.lado); if (m.vencedor !== null && m.vencedor !== perdeu) muda++;
  }
  console.log(
    `${limiar.toFixed(2)} · ${rec.toFixed(2)} → ${((100 * n) / todos.length).toFixed(0)}% · ${n ? q(ts, 0.5).toFixed(1) : '-'} · ${
      ((100 * antes) / todos.length).toFixed(0)
    }% · ${n ? ((100 * muda) / n).toFixed(0) : '-'}%`
  );
}

// por par, uma configuração: node burst.ts <json> <estadio> <limiar> <recupera>
const [lim, rec] = process.argv.slice(4);
if (lim && rec) {
  const porPar = new Map<string, { n: number; b: number; ts: number[] }>();
  for (const { m, g } of brutos) {
    const k = [m.a, m.b].sort().join(' × '), e = porPar.get(k) ?? { n: 0, b: 0, ts: [] };
    const b = burst(g, Number(lim), Number(rec)); e.n++;
    if (b && b.t < m.duracao) { e.b++; e.ts.push(b.t); }
    porPar.set(k, e);
  }
  console.log(`\npor par (limiar ${lim}, recupera ${rec}): burst / duelos, t p50, duração natural média`);
  for (const [k, e] of porPar) console.log(
    `  ${k}: ${e.b}/${e.n} · ${e.ts.length ? q(e.ts, 0.5).toFixed(1) : '-'} s · ${
      (todos.filter((m) => [m.a, m.b].sort().join(' × ') === k).reduce((s, m) => s + m.duracao, 0) / e.n).toFixed(1)
    } s`
  );
}
