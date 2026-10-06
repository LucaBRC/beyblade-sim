// claude---(sim-beys)
// Contato bey × bey pelo contorno.
//  - Fase larga: distância entre os centros de massa contra os tamanhos dos dois beys.
//  - Fase estreita: pontos do contorno de A, na janela angular voltada para B, levados ao quadro de B.
//    Lá, a altura acha a faixa de B e o ângulo dá o raio varrido de B (máximo na janela que B gira
//    em um tick: o CCD da rotação). Penetração = raio varrido − distância ao eixo de B. Depois o mesmo
//    com os papéis trocados. O ponto mais fundo dá o contato. A normal é a da superfície penetrada,
//    em 3D: tem a inclinação do perfil no ponto (face chanfrada levanta ou afunda o outro).
//  - Contato especulativo até MARGEM de folga (o laço de impulsos só deixa fechar a folga).
// Atrito e restituição vêm do par de materiais dos dois pontos.

import { v, add, sub, scale, len, dot as dotN } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import { rotate, conj } from '../core/quat.ts';
import { atan2, hypot, senCos } from '../core/trig/index.ts'; // claude---(troca-trig) trig própria no laço
import type { FaixaContorno, Material } from './bey-spec.ts';
import type { Corpo } from './corpo.ts';
import { eixo, giro } from './corpo.ts';
import { materialNoAngulo, raioMaximo, raioNoAngulo, raioVarrido } from './contorno.ts';
import { normalDoContato } from './normal-contato.ts'; // claude---(coice-falso)
import type { ContatoImpulso } from './impulsos.ts';
import type { TabelaMateriais } from './materiais.ts';
import { parDe } from './materiais.ts';
import { atritoComFrame } from './frame-livre.ts'; // claude---(sistema-4d)
import { profundidadeGirada } from './fechamento-geo.ts'; // claude---(choque-geometrico)

/** folga máxima de um contato especulativo, m (cobre ~6 m/s de aproximação a 2 kHz) */
export const MARGEM = 0.003;
/** meia janela angular amostrada em cada faixa, rad, e número de amostras nela */
export const JANELA = Math.PI / 6; // claude---(manifold) exportados para o manifold-beys.ts
export const AMOSTRAS = 17;

export interface ContatoBeys {
  readonly contato: ContatoImpulso;
  /** material no ponto, de a e de b */
  readonly materiais: readonly [Material, Material];
}

// claude---(choque-geometrico) geo
interface Achado {
  varrida: number; profundidade: number; ponto: Vec3; normal: Vec3; mPen: Material; mAlvo: Material;
  geo: { f: FaixaContorno; theta: number; fa: FaixaContorno; radial: number }
}

const tamanho = new WeakMap<Corpo['spec'], { raio: number; altura: number }>();
// claude---(manifold) exportado
export function tamanhoDe(c: Corpo): { raio: number; altura: number } {
  let t = tamanho.get(c.spec);
  if (!t) {
    const fs = c.spec.contorno;
    t = { raio: Math.max(0, ...fs.map(raioMaximo)), altura: fs.length ? (fs.at(-1) as FaixaContorno).y1 : 0 };
    tamanho.set(c.spec, t);
  }
  return t;
}

/** Faixa do corpo que contém a altura y (acima do fundo da ponta), ou null. */
// claude---(manifold) exportado
export function faixaNaAltura(c: Corpo, y: number): FaixaContorno | null {
  for (const f of c.spec.contorno) if (y >= f.y0 && y < f.y1) return f;
  return null;
}

/** Ponto mais fundo de P (que penetra) em A (o alvo). Normal: da superfície de A, para fora de A. */
function maisFundo(P: Corpo, A: Corpo, dt: number): Achado | null {
  const exP = rotate(P.q, v(1, 0, 0)), ezP = rotate(P.q, v(0, 0, 1)), uP = eixo(P);
  const janelaA = Math.abs(giro(A)) * dt;
  const raioA = tamanhoDe(A).raio;
  let melhor: Achado | null = null;
  for (const f of P.spec.contorno) {
    const yMeio = (f.y0 + f.y1) / 2;
    const centro = add(P.p, scale(uP, yMeio - P.spec.l));
    const d = sub(A.p, centro);
    if (hypot(d.x, d.z) > raioMaximo(f) + raioA + MARGEM) continue;
    const b = rotate(conj(P.q), d);
    const theta0 = atan2(b.z, b.x);
    for (let s = 0; s < AMOSTRAS; s++) {
      const theta = theta0 - JANELA + (2 * JANELA * s) / (AMOSTRAS - 1);
      const r = raioNoAngulo(f, theta);
      if (r <= 0) continue;
      const sc = senCos(theta); // claude---(troca-trig)
      const ponto = add(centro, add(scale(exP, r * sc.cos), scale(ezP, r * sc.sen)));
      const q = rotate(conj(A.q), sub(ponto, A.p)); // no quadro de A
      const fa = faixaNaAltura(A, q.y + A.spec.l);
      if (!fa) continue;
      const phi = atan2(q.z, q.x);
      // o raio varrido só detecta (o dente que vai girar até aqui no tick); a profundidade que vai para
      // o laço é a do raio atual, para a correção não empurrar contra um dente que ainda não chegou
      const rho = hypot(q.x, q.z);
      const varrida = raioVarrido(fa, phi, janelaA) - rho;
      if (varrida <= -MARGEM || (melhor && varrida <= melhor.varrida)) continue;
      // claude---(normal-3d) normal com a inclinação do perfil de A ali; a profundidade vai ao longo dela
      const n = normalDoContato(A, P, q.y + A.spec.l, phi, q.x, q.z, f, theta); // claude---(coice-falso) vértice × face
      const radial = (n.x * q.x + n.z * q.z) / (rho || 1);
      melhor = {
        varrida, profundidade: (raioNoAngulo(fa, phi) - rho) * radial, ponto, normal: rotate(A.q, v(n.x, n.y, n.z)),
        mPen: materialNoAngulo(f, theta), mAlvo: materialNoAngulo(fa, phi), geo: { f, theta, fa, radial },
      };
    }
  }
  return melhor;
}

/** Contato entre a e b (normal de b para a), ou null se estão longe. */
export function contatoEntreBeys(a: Corpo, b: Corpo, materiais: TabelaMateriais, dt: number): ContatoBeys | null {
  const ta = tamanhoDe(a), tb = tamanhoDe(b);
  if (len(sub(a.p, b.p)) > ta.raio + tb.raio + ta.altura + tb.altura + MARGEM) return null;
  const deA = maisFundo(a, b, dt); // ponto de a dentro de b: normal de b, já de b para a
  const deB = maisFundo(b, a, dt); // ponto de b dentro de a: normal de a aponta para b; inverte
  if (!deA && !deB) return null;
  const usarA = deA !== null && (deB === null || deA.varrida >= deB.varrida);
  const k = (usarA ? deA : deB) as Achado;
  const normal = usarA ? k.normal : scale(k.normal, -1);
  const mats: [Material, Material] = usarA ? [k.mPen, k.mAlvo] : [k.mAlvo, k.mPen];
  const par = parDe(materiais, mats[0], mats[1]);
  const geo = a.spec.fechamentoGeometrico || b.spec.fechamentoGeometrico; // claude---(choque-geometrico)
  const [P, A] = usarA ? [a, b] : [b, a];
  const vnGeo = geo ? dotN(normal, sub(a.v, b.v)) - (profundidadeGirada(P, A, k.geo.f, k.geo.theta, k.geo.fa, k.geo.radial, dt) - k.profundidade) / dt : 0;
  return {
    contato: {
      a, b, ponto: k.ponto, normal, profundidade: k.profundidade, restituicao: par.restituicao, raioGiro: 0, correcaoNaPosicao: true,
      atrito: atritoComFrame(par.atrito, a, mats[0], b, mats[1]), // claude---(sistema-4d) frame livre (frame-livre.ts); sem ele, par.atrito
      ...(par.escoamento === undefined ? {} : { escoamento: par.escoamento }), // claude---(restituicao-velocidade)
      ...(par.macio ? { macio: par.macio } : {}), // claude---(f2b-ligar) par macio (borracha × ABS ou zamak)
      ...(a.spec.semQuiqueEspeculativo || b.spec.semQuiqueEspeculativo ? { semQuique: true } : {}), // claude---(choque-especulativo)
      ...(geo ? { vnGeo } : {}), // claude---(choque-geometrico)
    },
    materiais: mats,
  };
}
