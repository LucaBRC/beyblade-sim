// claude---(diag-rf)
// Testes de causa com os ticks já rastreados (sem rodar de novo):
//  (i) na rampa, o lado da borda que toca separado por θ (eixo × vertical) < ou ≥ inclinação local da
//      superfície: se a borda é escolhida pela inclinação própria do bey, θ < α dá quase só borda de fora;
//  (ii) em cada máximo de r (relevo ≥ 10 mm), o azimute da borda (mundo) antes × depois, os choques
//      (N > 3·m·g) perto do máximo e o deslizamento na volta;
//  (iii) o dreno de giro dos choques por região e, nesses ticks, o alvo de Baumgarte × o de quique
//      (as fórmulas de impulsos.ts: min(1, β/dt·(pen − folga)) e −e·vn0 abaixo de −5 cm/s);
//  (iv) os choques da roda: azimute do ponto e quanto L_orb a normal deles dá.

import type { BeySpec } from '../../sim/bey-spec.ts';
import { DT } from '../../sim/mundo.ts';
import type { Tick } from './rastro.ts';
import { REGIOES } from './regioes.ts';

const f = (x: number, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : String(x));
const soma = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const grau = 180 / Math.PI;
const toca = (k: Tick) => k.ponta !== null && k.ponta.imp.jn > 0;
const regiao = (k: Tick) => REGIOES.find((g) => k.fundo.r >= g.de && k.fundo.r < g.ate)!.nome;
/** azimute circular médio (rad) e R̄ */
function media(angs: readonly number[]) {
  const c = soma(angs.map(Math.cos)), s = soma(angs.map(Math.sin));
  return { a: Math.atan2(s, c), R: angs.length ? Math.hypot(c, s) / angs.length : NaN };
}

export function causas(ticks: readonly Tick[], spec: BeySpec): string[] {
  const m = spec.massa, forte = (k: Tick) => toca(k) && k.ponta!.imp.jn / DT > 3 * m * 9.81;
  const linhas: string[] = [];
  // (i)
  const rampa = ticks.filter((k) => toca(k) && regiao(k) === 'rampa');
  const lado = (xs: readonly Tick[]) => `${xs.length} ticks, borda de fora ${f((100 * xs.filter((k) => k.ponta!.desloc.r > 0).length) / (xs.length || 1), 0)}%`;
  linhas.push(`(i) rampa: θ < α local: ${lado(rampa.filter((k) => k.incVertical < k.inclChao))}; θ ≥ α: ${
    lado(rampa.filter((k) => k.incVertical >= k.inclChao))
  } ` +
    `(α médio ${f((soma(rampa.map((k) => k.inclChao)) / (rampa.length || 1)) * grau)}°)`);
  // (ii) máximos de r com relevo de 10 mm (zigue-zague com histerese)
  const r = ticks.map((k) => Math.hypot(k.p.x, k.p.z));
  const maximos: number[] = [];
  let subindo = true, iExt = 0;
  for (let i = 0; i < r.length; i++) {
    if (subindo) { if (r[i]! > r[iExt]!) iExt = i; else if (r[iExt]! - r[i]! >= 0.01) { maximos.push(iExt); subindo = false; iExt = i; } }
    else if (r[i]! < r[iExt]!) iExt = i; else if (r[i]! - r[iExt]! >= 0.01) { subindo = true; iExt = i; }
  }
  const janela = Math.round(0.1 / DT), perto = Math.round(0.05 / DT);
  let viram = 0, comChoque = 0, viramComChoque = 0;
  for (const i of maximos) {
    const borda = (xs: readonly Tick[]) => media(xs.filter(toca).map((k) => Math.atan2(k.ponta!.bordaZ, k.ponta!.bordaX)));
    const antes = borda(ticks.slice(Math.max(0, i - janela), i)), depois = borda(ticks.slice(i + 1, i + 1 + janela));
    let giro = Math.abs(depois.a - antes.a) * grau % 360;
    if (giro > 180) giro = 360 - giro;
    const choques = ticks.slice(Math.max(0, i - perto), i + perto).filter(forte).length;
    const virou = giro > 90;
    viram += virou ? 1 : 0; comChoque += choques > 0 ? 1 : 0; viramComChoque += virou && choques > 0 ? 1 : 0;
    const desliz = (xs: readonly Tick[]) => { const p = xs.filter(toca).map((k) => k.ponta!.deslizMod); return soma(p) / (p.length || 1); };
    linhas.push(`  r máx ${f(r[i]! * 1000, 0)} mm aos ${
      f(ticks[i]!.tick * DT, 2)
    } s: borda ${f(antes.a * grau, 0)}° (R̄ ${f(antes.R, 2)}) → ${f(depois.a * grau, 0)}° (R̄ ${f(depois.R, 2)}), ` +
      `vira ${f(giro, 0)}°; choques ±50 ms ${choques}; deslizamento ${
        f(desliz(ticks.slice(Math.max(0, i - janela), i)), 2)
      } → ${f(desliz(ticks.slice(i + 1, i + 1 + janela)), 2)} m/s`);
  }
  linhas.splice(
    1, 0,
    `(ii) ${maximos.length} máximos de r: borda vira > 90° em ${viram}; com choque (N > 3·m·g) a ±50 ms em ${comChoque}; os dois juntos em ${viramComChoque}`
  );
  // (iii)
  const sg = Math.sign(ticks[0]?.giro ?? 1);
  const partes = REGIOES.map((g) => {
    const ks = ticks.filter((k) => forte(k) && regiao(k) === g.nome);
    return `${g.nome} ${ks.length} ticks Δω ${f((sg * soma(ks.map((k) => k.dGiro.pontaAtrito))) / spec.I3, 1)} rad/s`;
  });
  const fortes = ticks.filter(forte);
  const baum = (k: Tick) => (k.penModelo >= 0 ? Math.min(1, (0.2 / DT) * Math.max(0, k.penModelo - 0.00002)) : 0);
  const quique = (k: Tick) => (k.ponta!.vn0 < -0.05 ? -spec.restituicao * k.ponta!.vn0 : 0);
  const domina = fortes.filter((k) => baum(k) > quique(k)).length;
  linhas.push(`(iii) choques da ponta (N > 3·m·g): ${partes.join('; ')}. Alvo de Baumgarte > alvo de quique em ${domina} de ${fortes.length}; ` +
    `médias: Baumgarte ${f(soma(fortes.map(baum)) / (fortes.length || 1), 3)} m/s, quique ${f(soma(fortes.map(quique)) / (fortes.length || 1), 3)} m/s, ` +
    `vn0 ${f(soma(fortes.map((k) => k.ponta!.vn0)) / (fortes.length || 1), 3)} m/s, penetração do modelo ${
      f((soma(fortes.map((k) => k.penModelo)) / (fortes.length || 1)) * 1000, 3)
    } mm`);
  // (iv)
  const rodas = ticks.filter((k) => k.roda && k.roda.imp.jn > 0);
  const az = rodas.map((k) => f(Math.atan2(k.roda!.imp.ponto.z, k.roda!.imp.ponto.x) * grau, 0));
  linhas.push(`(iv) roda: ${rodas.length} ticks; azimutes do ponto (°): ${[...new Set(az)].slice(0, 20).join(' ')}; ` +
    `ΔL_orb pela normal ${f(soma(rodas.map((k) => Math.hypot(k.p.x, k.p.z) * k.roda!.JnT)) * 1e6, 0)}, pelo atrito ${
      f(soma(rodas.map((k) => Math.hypot(k.p.x, k.p.z) * k.roda!.JtRT.t)) * 1e6, 0)
    } mg·m²/s`);
  return linhas;
}
