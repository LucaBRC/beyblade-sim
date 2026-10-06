// claude---(diag-rf)
// Direções no referencial do MUNDO (não do estádio): se a borda que toca é escolhida pela inclinação própria
// do bey (azimute que só precessa devagar) e não pela rampa, o empurrão da ponta aponta quase sempre para o
// mesmo lado do mundo, e numa tigela uma força de direção fixa dá vai-e-volta ao longo dela, não órbita.
// Mede: concentração (comprimento médio resultante R̄, 0 = espalhado, 1 = fixo) da direção do atrito da
// ponta e do lado da borda, por sub-janela; e o eixo principal da trajetória (PCA de x, z) com a razão λ1/λ2
// (≫ 1 = vai-e-volta numa reta). Ferramenta: atan2 e cos aqui são permitidos (não é o sim).

import type { Tick } from './rastro.ts';

const grau = 180 / Math.PI;
const f = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : String(x));

/** média circular ponderada; dobrar = true trata a direção como reta (sem sentido). */
function circular(angs: readonly number[], pesos: readonly number[], dobrar: boolean) {
  const k = dobrar ? 2 : 1;
  let c = 0, s = 0, w = 0;
  angs.forEach((a, i) => { c += pesos[i]! * Math.cos(k * a); s += pesos[i]! * Math.sin(k * a); w += pesos[i]!; });
  return { media: Math.atan2(s, c) / k, R: w > 0 ? Math.hypot(c, s) / w : NaN };
}

function trajetoria(ts: readonly Tick[]) {
  const n = ts.length, mx = ts.reduce((a, k) => a + k.p.x, 0) / n, mz = ts.reduce((a, k) => a + k.p.z, 0) / n;
  let sxx = 0, szz = 0, sxz = 0;
  for (const k of ts) { const dx = k.p.x - mx, dz = k.p.z - mz; sxx += dx * dx; szz += dz * dz; sxz += dx * dz; }
  const tr = sxx + szz, det = sxx * szz - sxz * sxz, d = Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
  return { eixo: 0.5 * Math.atan2(2 * sxz, sxx - szz), razao: (tr / 2 + d) / Math.max(1e-30, tr / 2 - d) };
}

/** Uma linha por sub-janela de `passo` ticks. */
export function direcoes(ticks: readonly Tick[], passo: number): string[] {
  const linhas = [`direções no mundo, sub-janelas de ${passo} ticks: trajetória (eixo°, λ1/λ2) | atrito da ponta (dir°, R̄ com sentido, R̄ como reta) | ` +
    `lado da borda (dir°, R̄) | ângulo entre o atrito e o eixo da trajetória | entre a direção de rolar na borda e a trajetória`];
  for (let i = 0; i + passo <= ticks.length; i += passo) {
    const ts = ticks.slice(i, i + passo);
    const tr = trajetoria(ts);
    const P = ts.filter((k) => k.ponta && k.ponta.imp.jn > 0).map((k) => k.ponta!);
    const angF = P.map((p) => Math.atan2(p.imp.Jt.z, p.imp.Jt.x)), pesoF = P.map((p) => Math.hypot(p.imp.Jt.x, p.imp.Jt.z));
    const fComSentido = circular(angF, pesoF, false), fReta = circular(angF, pesoF, true);
    const borda = circular(P.map((p) => Math.atan2(p.bordaZ, p.bordaX)), P.map(() => 1), false);
    const reta = (a: number) => { const x = Math.abs(a * grau) % 180; return x > 90 ? 180 - x : x; };
    const entre = reta(fReta.media - tr.eixo), rolar = reta(borda.media + Math.PI / 2 - tr.eixo);
    linhas.push(`  ${f(ts[0]!.tick / 2000, 2)}–${f((ts.at(-1)!.tick + 1) / 2000, 2)} s: trajetória ${f(tr.eixo * grau, 0)}°, ${f(tr.razao, 1)} | ` +
      `atrito ${
        f(fComSentido.media * grau, 0)
      }°, R̄ ${f(fComSentido.R)}, reta R̄ ${f(fReta.R)} (${P.length} ticks) | borda ${
        f(borda.media * grau, 0)
      }°, R̄ ${f(borda.R)} | ${f(entre, 0)}° | rolar (⟂ borda) × trajetória ${f(rolar, 0)}°`);
  }
  return linhas;
}
