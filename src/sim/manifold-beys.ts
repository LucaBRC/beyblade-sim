// claude---(manifold)
// Manifold bey × bey: até cfg.maxPontos pontos por par.
//  - As amostras são as do contato de um ponto só (contato-beys.ts): cada faixa de P, na janela voltada
//    para A, levada ao quadro de A; o raio varrido de A decide se a amostra é candidata (> −MARGEM).
//  - O primeiro ponto é o de maior penetração varrida, escolhido como em contato-beys.ts (as mesmas contas
//    na mesma ordem): é o CCD do choque rápido e sai igual ao ponto único, menos o ponto de aplicação, que
//    vai para o meio entre as duas superfícies (contatoDe).
//  - Os outros são máximos locais da penetração atual na grade faixa × amostra de cada lado (a varrida
//    espalha um dente por toda a janela que ele gira no tick, ±14° a 500 rad/s, e juntaria os lobos),
//    escolhidos do mais fundo para o mais raso, fora do lobo (ângulo × altura, no quadro de b) dos já escolhidos.
// Cada ponto tem a normal da superfície penetrada ali, a profundidade e o material das duas superfícies.

import { v, add, sub, scale, len, dot } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import { rotate, conj } from '../core/quat.ts';
import { atan2, hypot, senCos } from '../core/trig/index.ts'; // claude---(troca-trig) trig própria no laço
import type { FaixaContorno, Material } from './bey-spec.ts';
import type { Corpo } from './corpo.ts';
import { eixo, giro } from './corpo.ts';
import { materialNoAngulo, raioMaximo, raioNoAngulo, raioVarrido } from './contorno.ts';
import { normalDoContato } from './normal-contato.ts'; // claude---(coice-falso)
import type { ContatoBeys } from './contato-beys.ts';
import { AMOSTRAS, JANELA, MARGEM, faixaNaAltura, tamanhoDe } from './contato-beys.ts';
import type { TabelaMateriais } from './materiais.ts';
import { parDe } from './materiais.ts';
import { atritoComFrame } from './frame-livre.ts'; // claude---(sistema-4d)
import { profundidadeGirada } from './fechamento-geo.ts'; // claude---(choque-geometrico)
import type { Candidato, ConfigContato } from './manifold.ts';
import { escolher, ganha } from './manifold.ts';

export interface PontoBeys extends ContatoBeys {
  /** penetração varrida (o CCD da rotação), m */
  readonly varrida: number;
  /** lobo do ponto no quadro de b: ângulo (rad) e altura acima do fundo da ponta (m), da amostra */
  readonly lobo: { readonly ang: number; readonly y: number };
}

/** Amostra candidata de P dentro de A. `ladoB`: P é b (o ponto se inverte no fim). */
export interface Amostra extends Candidato { // claude---(coice-falso) exportada para o diagnóstico
  readonly ladoB: boolean;
  readonly varrida: number;
  readonly ponto: Vec3;
  /** no quadro de A */
  readonly q: Vec3;
  readonly rho: number;
  readonly phi: number;
  readonly f: FaixaContorno;
  readonly fa: FaixaContorno;
  readonly theta: number;
}

/** Grade faixa × amostra das candidatas de P em A (null = não é candidata). */
function grade(P: Corpo, A: Corpo, dt: number, ladoB: boolean, b: Corpo): (Amostra | null)[] {
  const exP = rotate(P.q, v(1, 0, 0)), ezP = rotate(P.q, v(0, 0, 1)), uP = eixo(P);
  const janelaA = Math.abs(giro(A)) * dt;
  const raioA = tamanhoDe(A).raio;
  const nf = P.spec.contorno.length;
  const g: (Amostra | null)[] = new Array(nf * AMOSTRAS).fill(null);
  for (let fi = 0; fi < nf; fi++) {
    const f = P.spec.contorno[fi] as FaixaContorno;
    const yMeio = (f.y0 + f.y1) / 2;
    const centro = add(P.p, scale(uP, yMeio - P.spec.l));
    const d = sub(A.p, centro);
    if (hypot(d.x, d.z) > raioMaximo(f) + raioA + MARGEM) continue;
    const bl = rotate(conj(P.q), d);
    const theta0 = atan2(bl.z, bl.x);
    for (let s = 0; s < AMOSTRAS; s++) {
      const theta = theta0 - JANELA + (2 * JANELA * s) / (AMOSTRAS - 1);
      const r = raioNoAngulo(f, theta);
      if (r <= 0) continue;
      const sc = senCos(theta); // claude---(troca-trig)
      const ponto = add(centro, add(scale(exP, r * sc.cos), scale(ezP, r * sc.sen)));
      const q = rotate(conj(A.q), sub(ponto, A.p));
      const fa = faixaNaAltura(A, q.y + A.spec.l);
      if (!fa) continue;
      const phi = atan2(q.z, q.x);
      const rho = hypot(q.x, q.z);
      const varrida = raioVarrido(fa, phi, janelaA) - rho;
      if (varrida <= -MARGEM) continue;
      const i = fi * AMOSTRAS + s;
      g[i] = {
        ladoB, varrida, ponto, q, rho, phi, f, fa, theta, valor: raioNoAngulo(fa, phi) - rho, ordem: (ladoB ? nf * AMOSTRAS : 0) + i,
        ang: ladoB ? theta : phi, y: ladoB ? yMeio : q.y + b.spec.l,
      };
    }
  }
  return g;
}

/** O de maior varrida, o primeiro em caso de empate (como em contato-beys.ts). */
function maisFundo(g: readonly (Amostra | null)[]): Amostra | null {
  let melhor: Amostra | null = null;
  for (const x of g) if (x && (!melhor || x.varrida > melhor.varrida)) melhor = x;
  return melhor;
}

/** Máximos locais da penetração atual (vizinhos: faixa ± 1 e amostra ± 1). */
function maximosLocais(g: readonly (Amostra | null)[]): Amostra[] {
  const out: Amostra[] = [];
  const nf = g.length / AMOSTRAS;
  for (let i = 0; i < g.length; i++) {
    const x = g[i];
    if (!x) continue;
    const fi = Math.floor(i / AMOSTRAS), s = i % AMOSTRAS;
    const vizinhos = [fi > 0 ? i - AMOSTRAS : -1, fi < nf - 1 ? i + AMOSTRAS : -1, s > 0 ? i - 1 : -1, s < AMOSTRAS - 1 ? i + 1 : -1];
    if (vizinhos.every((j) => { const y = j >= 0 ? g[j] : null; return !y || ganha(x.valor, x.ordem, y.valor, y.ordem); })) out.push(x);
  }
  return out;
}

/** Fator da normal na radial: profundidade na normal = (r − ρ) · fator (como em contato-beys.ts). */
function fatorNormal(k: Amostra, a: Corpo, b: Corpo): { n: Vec3; radial: number } {
  const A = k.ladoB ? a : b, P = k.ladoB ? b : a;
  const n = normalDoContato(A, P, k.q.y + A.spec.l, k.phi, k.q.x, k.q.z, k.f, k.theta); // claude---(coice-falso) vértice × face
  return { n: v(n.x, n.y, n.z), radial: (n.x * k.q.x + n.z * k.q.z) / (k.rho || 1) };
}

/**
 * A amostra com a profundidade na normal (a da janela e da ordem em `escolher`): numa quina a normal sai a
 * até 60° da radial (contorno.ts, INCLINACAO_MAXIMA) e a radial dobraria a profundidade. O 1º ponto leva
 * também a varrida na normal (alcance): ele é o primeiro pela varrida, e a janela o julga por ela.
 */
function naNormal(k: Amostra, a: Corpo, b: Corpo, primeiro: boolean): Amostra {
  const { radial } = fatorNormal(k, a, b);
  return { ...k, valor: k.valor * radial, ...(primeiro ? { alcance: k.varrida * radial } : {}) };
}

/**
 * O ponto como contato do par (normal de b para a), com as contas de contato-beys.ts, menos o ponto de
 * aplicação: a amostra está na superfície de P e a de A fica a `profundidade` dela ao longo da normal de A.
 * Com o ponto na superfície de P, o braço de A incluía a folga do contato especulativo (escorregamento a
 * mais ≈ |ωA|·folga e troca de giro assimétrica em folga/R, achado do oráculo MuJoCo). O ponto vai para o
 * meio do caminho entre as duas superfícies: os dois braços são iguais e o impulso continua num ponto só
 * (o momento angular do par se conserva).
 */
function contatoDe(k: Amostra, a: Corpo, b: Corpo, materiais: TabelaMateriais, dt: number): PontoBeys {
  const A = k.ladoB ? a : b, P = k.ladoB ? b : a;
  const { n, radial } = fatorNormal(k, a, b);
  const normalA = rotate(A.q, n);
  const profundidade = (raioNoAngulo(k.fa, k.phi) - k.rho) * radial;
  const mPen = materialNoAngulo(k.f, k.theta), mAlvo = materialNoAngulo(k.fa, k.phi);
  const normal = k.ladoB ? scale(normalA, -1) : normalA;
  const mats: [Material, Material] = k.ladoB ? [mAlvo, mPen] : [mPen, mAlvo];
  const par = parDe(materiais, mats[0], mats[1]);
  const geo = a.spec.fechamentoGeometrico || b.spec.fechamentoGeometrico; // claude---(choque-geometrico)
  const vnGeo = geo ? dot(normal, sub(a.v, b.v)) - (profundidadeGirada(P, A, k.f, k.theta, k.fa, radial, dt) - profundidade) / dt : 0;
  return {
    contato: {
      a, b, ponto: add(k.ponto, scale(normalA, profundidade / 2)), normal, profundidade,
      atrito: atritoComFrame(par.atrito, a, mats[0], b, mats[1]), // claude---(sistema-4d) frame livre (frame-livre.ts); sem ele, par.atrito
      restituicao: par.restituicao, raioGiro: 0, correcaoNaPosicao: true,
      ...(par.escoamento === undefined ? {} : { escoamento: par.escoamento }),
      ...(par.macio ? { macio: par.macio } : {}), // claude---(f2b-ligar) par macio (borracha × ABS ou zamak)
      ...(a.spec.semQuiqueEspeculativo || b.spec.semQuiqueEspeculativo ? { semQuique: true } : {}), // claude---(choque-especulativo)
      ...(geo ? { vnGeo } : {}), // claude---(choque-geometrico)
    },
    materiais: mats, varrida: k.varrida, lobo: { ang: k.ang, y: k.y },
  };
}

// claude---(coice-falso) as amostras escolhidas, separadas do contato (o diagnóstico lê lado, φ, θ e faixas)
/** Amostras escolhidas entre a e b, na ordem dos pontos; vazio se não se tocam. A primeira é a do CCD. */
export function amostrasEntreBeys(a: Corpo, b: Corpo, dt: number, cfg: ConfigContato): Amostra[] {
  const ta = tamanhoDe(a), tb = tamanhoDe(b);
  if (len(sub(a.p, b.p)) > ta.raio + tb.raio + ta.altura + tb.altura + MARGEM) return [];
  const gA = grade(a, b, dt, false, b), gB = grade(b, a, dt, true, b);
  const deA = maisFundo(gA), deB = maisFundo(gB);
  if (!deA && !deB) return [];
  const primeiro = (deA !== null && (deB === null || deA.varrida >= deB.varrida) ? deA : deB) as Amostra;
  // claude---(manifold) os máximos locais saem da radial (a grade inteira, sem normal por amostra); a janela e a
  // ordem, da profundidade na normal (só dos poucos candidatos)
  const candidatos = [...maximosLocais(gA), ...maximosLocais(gB)].map((k) => naNormal(k, a, b, false));
  return cfg.maxPontos > 1 ? escolher([naNormal(primeiro, a, b, true)], candidatos, cfg) : [primeiro];
}

/** Pontos de contato entre a e b (normal de b para a); vazio se não se tocam. O primeiro é o do CCD. */
export function contatosEntreBeys(a: Corpo, b: Corpo, materiais: TabelaMateriais, dt: number, cfg: ConfigContato): PontoBeys[] {
  return amostrasEntreBeys(a, b, dt, cfg).map((k) => contatoDe(k, a, b, materiais, dt));
}
