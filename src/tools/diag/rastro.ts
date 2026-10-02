// claude---(diag-rf)
// Rastreio de um tick de um bey sozinho, sem mexer no sim: antes do passo real, monta os mesmos contatos
// (ponta, depois roda) num clone espião do corpo e roda o MESMO resolverContatos. O espião anota cada
// escrita em v e L; o passada() escreve 5 vezes por contato (v e L da normal, v e L do atrito, L do giro),
// então cada impulso sai exato, por contato e por parcela. Depois confere bit a bit com o passo real.

import { v, add, sub, scale, dot, cross, len } from '../../core/vec3.ts';
import type { Vec3 } from '../../core/vec3.ts';
import { rotate, conj } from '../../core/quat.ts';
import type { Corpo } from '../../sim/corpo.ts';
import { eixo, omega } from '../../sim/corpo.ts';
import { aplicarArrasto, contatoDaPonta, contatoDoContorno } from '../../sim/contato-chao.ts';
import { contatoRodaChao } from '../../sim/contato-roda-chao.ts';
import { resolverContatos } from '../../sim/impulsos.ts';
import type { ContatoImpulso } from '../../sim/impulsos.ts';
import { fatoresContensou } from '../../sim/contensou.ts';
import { MODELOS } from '../../sim/tips/index.ts';
import type { Mundo } from '../../sim/mundo.ts';
import { passo, fundoDaPonta, DT, GRAVIDADE } from '../../sim/mundo.ts';
import type { Arena } from '../../sim/arena.ts';

/** Componentes horizontais na base do estádio: r̂ (para fora) e t̂ (sentido da órbita do lançamento, +x → +z). */
export interface RT { readonly r: number; readonly t: number }
export interface ImpulsoContato { readonly jn: number; readonly Jt: Vec3; readonly js: number; readonly ponto: Vec3; readonly rA: Vec3; readonly normal: Vec3 }

export interface Tick {
  readonly tick: number;
  readonly p: Vec3; readonly vcm: RT; readonly giro: number;
  /** ângulo do eixo com a vertical e com a normal local no centro do disco da ponta, rad */
  readonly incVertical: number; readonly incNormal: number;
  /** ângulo do momento angular L (com o sinal do giro) com a vertical, rad */
  readonly incL: number;
  /** para onde o topo do eixo se inclina em relação à normal local (unitário, horizontal) */
  readonly ladoEixo: RT;
  /** fundo da ponta (no eixo): raio, altura acima do chão ali e componente radial da normal do chão ali */
  readonly fundo: { readonly r: number; readonly folga: number; readonly nR: number };
  /** penetração do disco da ponta no chão de verdade (32 pontos da borda + centro, sem plano local), m; e a do modelo (0 sem contato) */
  readonly penReal: number; readonly penModelo: number;
  readonly ponta: null | {
    /** fração de transição t (disco: 0 em pé, 1 na borda) e deslocamento do ponto em relação ao eixo */
    readonly t: number; readonly desloc: RT; readonly deslocMod: number; readonly bordaX: number; readonly bordaZ: number;
    /** no referencial do corpo: distância ao eixo e altura ao longo do eixo (m) */
    readonly corpoRaio: number; readonly corpoAltura: number;
    /** deslizamento tangente no ponto, antes de resolver, e suas parcelas */
    readonly desliz: RT; readonly deslizMod: number; readonly deCm: RT; readonly deGiroAxial: RT; readonly deGiroPerp: RT;
    readonly u: number; readonly F: number; readonly M: number; readonly raioContato: number;
    readonly imp: ImpulsoContato; readonly JtRT: RT; readonly JnRT: RT;
  };
  readonly roda: null | { readonly imp: ImpulsoContato; readonly JtRT: RT; readonly JnT: number; readonly material: string; readonly rPonto: number };
  /** variação da inclinação de L com a vertical por fonte, rad (primeira ordem por tick) */
  readonly dIncl: { readonly pontaNormal: number; readonly pontaAtrito: number; readonly pontaGiro: number; readonly roda: number };
  /** variação do giro axial (L·eixo) por fonte, kg·m²/s */
  readonly dGiro: { readonly pontaAtrito: number; readonly pontaGiro: number; readonly pontaNormal: number; readonly roda: number; readonly ar: number };
}

function base(p: Vec3) {
  const r = Math.hypot(p.x, p.z) || 1e-12;
  const rh = v(p.x / r, 0, p.z / r), th = v(-p.z / r, 0, p.x / r);
  return (a: Vec3): RT => ({ r: dot(a, rh), t: dot(a, th) });
}

/** Clone do corpo que anota cada escrita em v e L (o delta). */
function espiao(c: Corpo) {
  let vv = c.v, LL = c.L;
  const escritas: { campo: 'v' | 'L'; d: Vec3 }[] = [];
  const clone = {
    spec: c.spec, p: c.p, q: c.q, ativo: c.ativo, contato: c.contato,
    get v() { return vv; }, set v(x: Vec3) { escritas.push({ campo: 'v', d: sub(x, vv) }); vv = x; },
    get L() { return LL; }, set L(x: Vec3) { escritas.push({ campo: 'L', d: sub(x, LL) }); LL = x; },
  } as Corpo;
  return { clone, escritas };
}

/** Soma as escritas do contato i de n (5 por contato por passada) em impulso normal, tangente e de giro. */
function impulsoDe(escritas: readonly { d: Vec3 }[], i: number, n: number, k: ContatoImpulso, m: number): ImpulsoContato {
  let vN = v(0, 0, 0), vT = v(0, 0, 0), LS = v(0, 0, 0);
  for (let e = 5 * i; e < escritas.length; e += 5 * n) {
    vN = add(vN, escritas[e]!.d); vT = add(vT, escritas[e + 2]!.d); LS = add(LS, escritas[e + 4]!.d);
  }
  return { jn: dot(scale(vN, m), k.normal), Jt: scale(vT, m), js: dot(LS, k.normal), ponto: k.ponto, rA: sub(k.ponto, k.a.p), normal: k.normal };
}

function fundoDe(c: Corpo, m: Mundo) {
  const f = fundoDaPonta(c), n = m.chao.normal(f.x, f.z), r = Math.hypot(f.x, f.z) || 1e-12;
  return { r, folga: f.y - m.chao.altura(f.x, f.z), nR: (n.x * f.x + n.z * f.z) / r };
}

/** O disco (raio a, ⟂ ao eixo) contra o mapa de alturas de verdade: a maior penetração vertical × n.y local. */
function penetracaoReal(c: Corpo, m: Mundo, centro: Vec3): number {
  const a = c.spec.ponta.raio, ex = rotate(c.q, v(1, 0, 0)), ez = rotate(c.q, v(0, 0, 1));
  let pior = -Infinity;
  for (let k = 0; k <= 32; k++) {
    const ang = (2 * Math.PI * k) / 32, rr = k === 32 ? 0 : a;
    const p = add(centro, add(scale(ex, rr * Math.cos(ang)), scale(ez, rr * Math.sin(ang))));
    pior = Math.max(pior, (m.chao.altura(p.x, p.z) - p.y) * m.chao.normal(p.x, p.z).y);
  }
  return pior;
}

const igual = (a: Vec3, b: Vec3) => a.x === b.x && a.y === b.y && a.z === b.z;

/** Mede o tick que vem e dá o passo real. Lança se a réplica não bater bit a bit com o passo. */
export function rastrearTick(m: Mundo, arena: Arena): Tick {
  const c = m.corpos[0]!;
  const { clone, escritas } = espiao({ ...c, v: v(c.v.x, c.v.y - GRAVIDADE * DT, c.v.z) });
  const u = eixo(c), w0 = omega(clone), rt = base(c.p), massa = c.spec.massa;
  const kp = contatoDaPonta(clone, m.chao);
  const roda = contatoRodaChao(clone, m.chao);
  const kr = roda ? contatoDoContorno(clone, roda, arena.contato[roda.material]) : null;
  const contatos = [kp, kr].filter((k): k is ContatoImpulso => k !== null);
  // geometria e deslizamento antes de resolver (o mesmo estado que o preparar() vê)
  const centroDisco = sub(c.p, scale(u, c.spec.l));
  const n0 = m.chao.normal(centroDisco.x, centroDisco.z);
  const lado = sub(u, scale(n0, dot(u, n0))), sl = len(lado) || 1e-12;
  let ponta: Tick['ponta'] = null;
  const pontaGeo = MODELOS[c.spec.ponta.forma].contato(clone, m.chao);
  const vPre = clone.v, L0 = clone.L;
  const ok = resolverContatos(contatos, DT).length === contatos.length && escritas.length === 20 * contatos.length;
  if (!ok) throw new Error(`escritas ${escritas.length} para ${contatos.length} contatos`);
  const impP = kp ? impulsoDe(escritas, 0, contatos.length, kp, massa) : null;
  const impR = kr ? impulsoDe(escritas, contatos.length - 1, contatos.length, kr, massa) : null;
  const Lcontato = clone.L;
  aplicarArrasto(clone, DT);
  const dAr = dot(sub(clone.L, Lcontato), u);
  if (kp && pontaGeo && impP) {
    const rA = impP.rA, n = kp.normal;
    const tang = (a: Vec3) => sub(a, scale(n, dot(a, n)));
    const wAx = scale(u, dot(w0, u)), wPe = sub(w0, wAx);
    const vsPre = tang(add(vPre, cross(w0, rA)));
    const offset = sub(kp.ponto, centroDisco);
    const deslizMod = len(vsPre), wa = Math.abs(dot(w0, n)) * pontaGeo.raioContato;
    const f = fatoresContensou(pontaGeo.pressao, deslizMod, wa);
    const noCorpo = rotate(conj(c.q), rA);
    const s = len(sub(n0, scale(u, dot(n0, u))));
    ponta = {
      t: c.spec.ponta.forma === 'bola' || c.spec.ponta.forma === 'afiada' ? NaN : Math.min(1, s / Math.sin(c.spec.ponta.anguloTransicao)),
      desloc: rt(offset), deslocMod: len(tang(offset)), bordaX: offset.x, bordaZ: offset.z,
      corpoRaio: Math.hypot(noCorpo.x, noCorpo.z), corpoAltura: noCorpo.y,
      desliz: rt(vsPre), deslizMod, deCm: rt(tang(vPre)),
      deGiroAxial: rt(tang(cross(wAx, rA))), deGiroPerp: rt(tang(cross(wPe, rA))),
      u: wa > 0 ? deslizMod / wa : Infinity, F: f.forca, M: f.giro, raioContato: pontaGeo.raioContato,
      imp: impP, JtRT: rt(impP.Jt), JnRT: rt(scale(kp.normal, impP.jn)),
    };
  }
  const pontaNormal = impP ? dot(cross(impP.rA, scale(kp!.normal, impP.jn)), u) : 0;
  const dGiro = {
    pontaAtrito: impP ? dot(cross(impP.rA, impP.Jt), u) : 0,
    pontaGiro: impP ? impP.js * dot(kp!.normal, u) : 0,
    pontaNormal,
    roda: impR ? dot(cross(impR.rA, add(impR.Jt, scale(kr!.normal, impR.jn))), u) : 0,
    ar: dAr,
  };
  // Δθ_L de primeira ordem: θ = acos(σ·L̂_y), σ = sinal do giro; dθ = −σ·dL̂_y / sen θ
  const sg = Math.sign(dot(w0, u)), Lm = len(L0), Lh = scale(L0, 1 / Lm), senL = Math.sqrt(Math.max(1e-24, 1 - Lh.y * Lh.y));
  const incl = (dL: Vec3) => (-sg * (dL.y - Lh.y * dot(Lh, dL))) / (Lm * senL);
  const dIncl = {
    pontaNormal: impP ? incl(cross(impP.rA, scale(kp!.normal, impP.jn))) : 0,
    pontaAtrito: impP ? incl(cross(impP.rA, impP.Jt)) : 0,
    pontaGiro: impP ? incl(scale(kp!.normal, impP.js)) : 0,
    roda: impR ? incl(cross(impR.rA, add(impR.Jt, scale(kr!.normal, impR.jn)))) : 0,
  };
  const registro: Tick = {
    tick: m.tick, p: c.p, vcm: rt(c.v), giro: dot(w0, u),
    incVertical: Math.acos(Math.min(1, u.y)), incL: Math.acos(Math.min(1, (Math.sign(dot(w0, u)) * c.L.y) / len(c.L))), incNormal: Math.acos(Math.min(1, dot(u, n0))),
    ladoEixo: rt(scale(lado, 1 / sl)), ponta, fundo: fundoDe(c, m),
    penReal: penetracaoReal(c, m, centroDisco), penModelo: kp ? kp.profundidade : 0,
    roda: impR && roda ? { imp: impR, JtRT: rt(impR.Jt), JnT: rt(scale(kr!.normal, impR.jn)).t, material: roda.material, rPonto: Math.hypot(roda.ponto.x, roda.ponto.z) } : null,
    dGiro, dIncl,
  };
  passo(m);
  if (!igual(clone.v, c.v) || !igual(clone.L, c.L)) throw new Error(`réplica diverge do passo no tick ${registro.tick}`);
  return registro;
}
