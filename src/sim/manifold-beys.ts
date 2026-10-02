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

import { v, add, sub, scale, len } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import { rotate, conj } from '../core/quat.ts';
import type { FaixaContorno, Material } from './bey-spec.ts';
import type { Corpo } from './corpo.ts';
import { eixo, giro } from './corpo.ts';
import { materialNoAngulo, normalNoPonto, raioMaximo, raioNoAngulo, raioVarrido } from './contorno.ts';
import type { ContatoBeys } from './contato-beys.ts';
import { AMOSTRAS, JANELA, MARGEM, faixaNaAltura, tamanhoDe } from './contato-beys.ts';
import type { TabelaMateriais } from './materiais.ts';
import { parDe } from './materiais.ts';
import type { Candidato, ConfigContato } from './manifold.ts';
import { escolher, ganha } from './manifold.ts';

export interface PontoBeys extends ContatoBeys {
  /** penetração varrida (o CCD da rotação), m */
  readonly varrida: number;
  /** lobo do ponto no quadro de b: ângulo (rad) e altura acima do fundo da ponta (m), da amostra */
  readonly lobo: { readonly ang: number; readonly y: number };
}

/** Amostra candidata de P dentro de A. `ladoB`: P é b (o ponto se inverte no fim). */
interface Amostra extends Candidato {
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
    if (Math.hypot(d.x, d.z) > raioMaximo(f) + raioA + MARGEM) continue;
    const bl = rotate(conj(P.q), d);
    const theta0 = Math.atan2(bl.z, bl.x);
    for (let s = 0; s < AMOSTRAS; s++) {
      const theta = theta0 - JANELA + (2 * JANELA * s) / (AMOSTRAS - 1);
      const r = raioNoAngulo(f, theta);
      if (r <= 0) continue;
      const ponto = add(centro, add(scale(exP, r * Math.cos(theta)), scale(ezP, r * Math.sin(theta))));
      const q = rotate(conj(A.q), sub(ponto, A.p));
      const fa = faixaNaAltura(A, q.y + A.spec.l);
      if (!fa) continue;
      const phi = Math.atan2(q.z, q.x);
      const rho = Math.hypot(q.x, q.z);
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

/**
 * O ponto como contato do par (normal de b para a), com as contas de contato-beys.ts, menos o ponto de
 * aplicação: a amostra está na superfície de P e a de A fica a `profundidade` dela ao longo da normal de A.
 * Com o ponto na superfície de P, o braço de A incluía a folga do contato especulativo (escorregamento a
 * mais ≈ |ωA|·folga e troca de giro assimétrica em folga/R, achado do oráculo MuJoCo). O ponto vai para o
 * meio do caminho entre as duas superfícies: os dois braços são iguais e o impulso continua num ponto só
 * (o momento angular do par se conserva).
 */
function contatoDe(k: Amostra, a: Corpo, b: Corpo, materiais: TabelaMateriais): PontoBeys {
  const A = k.ladoB ? a : b;
  const n = normalNoPonto(A.spec, k.q.y + A.spec.l, k.phi);
  const radial = (n.x * k.q.x + n.z * k.q.z) / (k.rho || 1);
  const normalA = rotate(A.q, v(n.x, n.y, n.z));
  const profundidade = (raioNoAngulo(k.fa, k.phi) - k.rho) * radial;
  const mPen = materialNoAngulo(k.f, k.theta), mAlvo = materialNoAngulo(k.fa, k.phi);
  const normal = k.ladoB ? scale(normalA, -1) : normalA;
  const mats: [Material, Material] = k.ladoB ? [mAlvo, mPen] : [mPen, mAlvo];
  const par = parDe(materiais, mats[0], mats[1]);
  return {
    contato: {
      a, b, ponto: add(k.ponto, scale(normalA, profundidade / 2)), normal, profundidade, atrito: par.atrito,
      restituicao: par.restituicao, raioGiro: 0, correcaoNaPosicao: true,
      ...(par.escoamento === undefined ? {} : { escoamento: par.escoamento }),
    },
    materiais: mats, varrida: k.varrida, lobo: { ang: k.ang, y: k.y },
  };
}

/** Pontos de contato entre a e b (normal de b para a); vazio se não se tocam. O primeiro é o do CCD. */
export function contatosEntreBeys(a: Corpo, b: Corpo, materiais: TabelaMateriais, dt: number, cfg: ConfigContato): PontoBeys[] {
  const ta = tamanhoDe(a), tb = tamanhoDe(b);
  if (len(sub(a.p, b.p)) > ta.raio + tb.raio + ta.altura + tb.altura + MARGEM) return [];
  const gA = grade(a, b, dt, false, b), gB = grade(b, a, dt, true, b);
  const deA = maisFundo(gA), deB = maisFundo(gB);
  if (!deA && !deB) return [];
  const primeiro = (deA !== null && (deB === null || deA.varrida >= deB.varrida) ? deA : deB) as Amostra;
  const pontos = cfg.maxPontos > 1 ? escolher([primeiro], [...maximosLocais(gA), ...maximosLocais(gB)], cfg) : [primeiro];
  return pontos.map((k) => contatoDe(k, a, b, materiais));
}
