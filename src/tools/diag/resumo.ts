// claude---(diag-rf)
// Resumo de uma janela de ticks rastreados (rastro.ts): as contas que decidem as hipóteses do diagnóstico.
//  - órbita: L_orb = m·r·v_t só muda por impulso com componente em t̂ (numa tigela axissimétrica a normal
//    quase não tem); a variação vem separada por contato e por parcela (normal × atrito);
//  - ponta: inclinação contra a normal local, transição t, para onde o ponto sai do eixo (r̂ ou t̂),
//    deslizamento e suas parcelas, u, F̂, M̂, e para onde vai o atrito (r̂ ou t̂);
//  - giro: quanto do giro axial cada fonte tira.

import type { BeySpec } from '../../sim/bey-spec.ts';
import { DT } from '../../sim/mundo.ts';
import type { Tick } from './rastro.ts';

const media = (xs: readonly number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const soma = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const mediana = (xs: readonly number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? (s[Math.floor(s.length / 2)] as number) : NaN;
};
const f = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : String(x));
const grau = (x: number) => f((x * 180) / Math.PI, 1);
/** fração da norma num eixo: |a|/√(a² + b²), com o sinal de a */
const fracao = (a: number, b: number) => a / (Math.hypot(a, b) || 1e-30);

export function resumir(ticks: readonly Tick[], spec: BeySpec): string[] {
  if (!ticks.length) return ['sem ticks na janela'];
  const m = spec.massa, I3 = spec.I3;
  const r = ticks.map((k) => Math.hypot(k.p.x, k.p.z));
  const comPonta = ticks.filter((k) => k.ponta && k.ponta.imp.jn > 0);
  const comRoda = ticks.filter((k) => k.roda && k.roda.imp.jn > 0);
  const P = comPonta.map((k) => k.ponta!);
  const linhas: string[] = [];
  const primeiro = ticks[0]!, ultimo = ticks.at(-1)!;
  linhas.push(`— resumo (${ticks.length} ticks, ${f(ticks.length * DT, 2)} s)`);
  linhas.push(`posição: r ${f(Math.min(...r) * 1000, 0)}–${f(Math.max(...r) * 1000, 0)} mm (média ${f(media(r) * 1000, 0)}), ` +
    `y ${f(Math.min(...ticks.map((k) => k.p.y)) * 1000, 1)}–${f(Math.max(...ticks.map((k) => k.p.y)) * 1000, 1)} mm; ` +
    `|v_r| médio ${f(media(ticks.map((k) => Math.abs(k.vcm.r))))} m/s, v_t médio ${f(media(ticks.map((k) => k.vcm.t)))} m/s`);
  linhas.push(`inclinação: com a vertical média ${grau(media(ticks.map((k) => k.incVertical)))}° (máx ${grau(Math.max(...ticks.map((k) => k.incVertical)))}°), ` +
    `com a normal local média ${grau(media(ticks.map((k) => k.incNormal)))}° (máx ${grau(Math.max(...ticks.map((k) => k.incNormal)))}°); ` +
    `lado do topo do eixo contra a normal: |r̂| médio ${f(media(ticks.map((k) => Math.abs(k.ladoEixo.r))))}, |t̂| médio ${f(media(ticks.map((k) => Math.abs(k.ladoEixo.t))))}, ` +
    `r̂ médio com sinal ${f(media(ticks.map((k) => k.ladoEixo.r)))} (+ = topo para fora)`);
  linhas.push(`contato: ponta em ${f((100 * comPonta.length) / ticks.length, 0)}% dos ticks (N médio ${f(media(comPonta.map((k) => k.ponta!.imp.jn / DT)), 3)} N), ` +
    `roda em ${f((100 * comRoda.length) / ticks.length, 0)}% (N médio ${f(media(comRoda.map((k) => k.roda!.imp.jn / DT)), 3)} N, ` +
    `materiais ${[...new Set(comRoda.map((k) => k.roda!.material))].join(',') || '-'}, r do ponto ${f(media(comRoda.map((k) => k.roda!.rPonto)) * 1000, 0)} mm); peso m·g = ${f(m * 9.81, 3)} N`);
  if (P.length) {
    const tsT = P.map((p) => p.t).filter(Number.isFinite);
    linhas.push(`ponta: t médio ${f(media(tsT))}, t < 1 em ${f((100 * tsT.filter((t) => t < 1).length) / (tsT.length || 1), 0)}% ; ` +
      `ponto fora do eixo ${f(media(P.map((p) => p.deslocMod)) * 1000, 3)} mm (corpo: raio ${f(media(P.map((p) => p.corpoRaio)) * 1000, 3)} mm, altura ${f(media(P.map((p) => p.corpoAltura)) * 1000, 2)} mm); ` +
      `direção do deslocamento: |cos com r̂| médio ${f(media(P.map((p) => Math.abs(fracao(p.desloc.r, p.desloc.t)))))}, |cos com t̂| ${f(media(P.map((p) => Math.abs(fracao(p.desloc.t, p.desloc.r)))))}`);
    linhas.push(`deslizamento: |v_s| médio ${f(media(P.map((p) => p.deslizMod)))} m/s; parcelas médias |ω_axial×r| ${f(media(P.map((p) => Math.hypot(p.deGiroAxial.r, p.deGiroAxial.t))))}, ` +
      `|v_cm| ${f(media(P.map((p) => Math.hypot(p.deCm.r, p.deCm.t))))}, |ω_perp×r| ${f(media(P.map((p) => Math.hypot(p.deGiroPerp.r, p.deGiroPerp.t))))} m/s; ` +
      `|v_s|/|ω_axial×r| mediana ${f(mediana(P.map((p) => p.deslizMod / (Math.hypot(p.deGiroAxial.r, p.deGiroAxial.t) || 1e-30))))} (0 = rola sem deslizar, 1 = a translação não ajuda)`);
    linhas.push(`Contensou: u mediana ${f(mediana(P.map((p) => p.u)))}, u < 1 em ${f((100 * P.filter((p) => p.u < 1).length) / P.length, 0)}%, ` +
      `F̂ médio ${f(media(P.map((p) => p.F)), 3)}, M̂ médio ${f(media(P.map((p) => p.M)), 3)}, a do contato ${f(media(P.map((p) => p.raioContato)) * 1000, 3)} mm`);
    const Ft = P.map((p) => Math.hypot(p.JtRT.r, p.JtRT.t));
    linhas.push(`atrito da ponta: |F_t| médio ${f(media(Ft) / DT, 3)} N (μ·N·F̂ médio ${f(media(comPonta.map((k) => spec.ponta.atrito * k.ponta!.imp.jn * k.ponta!.F)) / DT, 3)} N); ` +
      `direção: |cos com r̂| ${f(media(P.map((p) => Math.abs(fracao(p.JtRT.r, p.JtRT.t)))))}, |cos com t̂| ${f(media(P.map((p) => Math.abs(fracao(p.JtRT.t, p.JtRT.r)))))}; ` +
      `soma: r̂ ${f(soma(P.map((p) => p.JtRT.r)) * 1000, 3)} mN·s, t̂ ${f(soma(P.map((p) => p.JtRT.t)) * 1000, 3)} mN·s; ` +
      `cos(F_t, v_cm) médio ${f(media(comPonta.map((k) => (k.ponta!.JtRT.r * k.vcm.r + k.ponta!.JtRT.t * k.vcm.t) / ((Math.hypot(k.ponta!.JtRT.r, k.ponta!.JtRT.t) * Math.hypot(k.vcm.r, k.vcm.t)) || 1e-30))))}`);
  }
  // órbita: ΔL_orb = r·(J·t̂), por contato e parcela; a normal sai de J_total − J_t
  const orb = (k: Tick, J: { r: number; t: number }) => Math.hypot(k.p.x, k.p.z) * J.t;
  const Lorb = (k: Tick) => m * Math.hypot(k.p.x, k.p.z) * k.vcm.t;
  linhas.push(`órbita: L_orb ${f(Lorb(primeiro) * 1e6, 2)} → ${f(Lorb(ultimo) * 1e6, 2)} mg·m²/s; variação pelo atrito da ponta ${f(soma(P.length ? comPonta.map((k) => orb(k, k.ponta!.JtRT)) : []) * 1e6, 2)}, ` +
    `pelo atrito da roda ${f(soma(comRoda.map((k) => orb(k, k.roda!.JtRT))) * 1e6, 2)} (mesma unidade); normal da ponta ${f(soma(comPonta.map((k) => orb(k, k.ponta!.JnRT))) * 1e6, 2)}, normal da roda ${f(soma(comRoda.map((k) => Math.hypot(k.p.x, k.p.z) * k.roda!.JnT)) * 1e6, 2)}; resto ${f((Lorb(ultimo) - Lorb(primeiro) - soma(comPonta.map((k) => orb(k, k.ponta!.JtRT))) - soma(comRoda.map((k) => orb(k, k.roda!.JtRT)))) * 1e6, 2)}`);
  const dg = (campo: keyof Tick['dGiro']) => soma(ticks.map((k) => k.dGiro[campo])) / I3;
  const rpm = (w: number) => (Math.abs(w) * 60) / (2 * Math.PI);
  linhas.push(`giro: ${f(rpm(primeiro.giro), 0)} → ${f(rpm(ultimo.giro), 0)} rpm; Δω axial por fonte (rad/s, + acelera no sentido do giro): ` +
    `ponta atrito ${f(Math.sign(primeiro.giro) * dg('pontaAtrito'), 1)}, ponta giro (M̂) ${f(Math.sign(primeiro.giro) * dg('pontaGiro'), 1)}, ponta normal ${f(Math.sign(primeiro.giro) * dg('pontaNormal'), 1)}, ` +
    `roda ${f(Math.sign(primeiro.giro) * dg('roda'), 1)}, ar ${f(Math.sign(primeiro.giro) * dg('ar'), 1)}; ` +
    `ponta atrito só dos ticks com N > 3·m·g ${f((Math.sign(primeiro.giro) * soma(ticks.filter((k) => (k.ponta?.imp.jn ?? 0) / DT > 3 * m * 9.81).map((k) => k.dGiro.pontaAtrito))) / I3, 1)}`);
  const di = (campo: keyof Tick['dIncl'], filtro: (k: Tick) => boolean = () => true) => grau(soma(ticks.filter(filtro).map((k) => k.dIncl[campo])));
  const forte = (k: Tick) => (k.ponta?.imp.jn ?? 0) / DT > 3 * m * 9.81;
  linhas.push(`inclinação com a vertical: eixo ${grau(primeiro.incVertical)}° → ${grau(ultimo.incVertical)}°, L ${grau(primeiro.incL)}° → ${grau(ultimo.incL)}°; Δθ somado por fonte (°, + inclina mais): ` +
    `ponta normal ${di('pontaNormal')}, ponta atrito ${di('pontaAtrito')} (dos ticks com N > 3·m·g: ${di('pontaAtrito', forte)}; ` +
    `${comPonta.filter(forte).length} ticks), ponta giro ${di('pontaGiro')}, roda ${di('roda')}`);
  return linhas;
}
