// claude---(sim-impulsos)
// Laço único de impulsos sequenciais (estilo Box2D/Catto) para todos os contatos do tick: ponta × chão,
// contorno × chão e bey × bey. Primeiro prepara todos (massas efetivas e velocidade-alvo, com o estado
// do começo do tick); depois, em ITERACOES passadas, cada contato aplica normal → atrito de Coulomb em
// disco (|jt| ≤ μ·jn; em bloco, na métrica de K) → atrito de giro (|js| ≤ μ·jn·raioGiro). Os impulsos são acumulados e limitados.
// claude---(contensou) na ponta, os dois limites vêm acoplados (Contensou): |jt| ≤ μ·jn·F̂(u) e |js| ≤ μ·jn·a·M̂(u),
// com u calculado uma vez no preparar, com as velocidades do começo do tick (dentro das iterações o limite
// perseguiria a si mesmo). Sem `contensou` (roda, contorno, bey × bey), F̂ = 1 e o raioGiro de sempre.
// Com um contato só no chão, as contas são as mesmas do 1A, na mesma ordem, menos o atrito em bloco (claude---(f2b-ligar)):
// com K tangente anisotrópica (ponta inclinada) ele muda bits; em pé no plano é bit a bit o grampo radial.
// claude---(f2b-ligar) preparar, Preparado e constantes em preparar.ts; a passada em três partes exportadas
// (normal, atrito, giro), para o teste de energia rodar o mesmo código.

import { add, sub, scale, dot } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Corpo } from './corpo.ts';
import { omega } from './corpo.ts';
import type { Pressao } from './contensou.ts';
import { BETA, FOLGA, aplicar, preparar, velocidadeRelativa } from './preparar.ts';
import type { Preparado } from './preparar.ts';
import { atritoDisco } from './atrito-bloco.ts'; // claude---(f2b-ligar)
import { restituir } from './restituir.ts'; // claude---(f2b-ligar)
import { impulsoNormalMacio } from './macio.ts'; // claude---(f2b-ligar)
import type { DescricaoMacia } from './materiais.ts';
export type { Preparado } from './preparar.ts'; // claude---(f2b-ligar) o bloco.ts e o warm-start.ts importam daqui

const ITERACOES = 4;

export interface ContatoImpulso {
  readonly a: Corpo;
  /** o outro corpo; null = o chão */
  readonly b: Corpo | null;
  /** ponto de aplicação, mundo */
  readonly ponto: Vec3;
  /** claude---(crista-normal) onde a superfície é tocada, se difere do ponto (ponta plana); só saída (fato), o solver não lê */
  readonly tocado?: Vec3;
  /** normal unitária, de b (ou do chão) para a */
  readonly normal: Vec3;
  /** > 0: penetração; < 0: folga (contato especulativo). m */
  readonly profundidade: number;
  readonly atrito: number;
  readonly restituicao: number;
  // claude---(restituicao-velocidade)
  /** velocidade de escoamento, m/s: acima dela e cai com (vY/v)^(1/4) (Johnson 1985, §11.4) */
  readonly escoamento?: number;
  /** raio efetivo do atrito de giro em torno da normal, m (0 = sem) */
  readonly raioGiro: number;
  /**
   * true: a penetração se corrige na posição (corrigirPosicoes, depois de integrar), sem velocidade de
   * correção; assim a correção não vira energia cinética. Usado no bey × bey.
   */
  readonly correcaoNaPosicao?: boolean;
  /** claude---(choque-especulativo) o ponto especulativo (profundidade < 0) não quica: alvo = profundidade/dt (preparar.ts) */
  readonly semQuique?: boolean;
  /** claude---(choque-geometrico) velocidade normal da folga pela geometria (m/s, < 0 fechando): no especulativo, alvo = profundidade/dt + (vn0 − vnGeo) */
  readonly vnGeo?: number;
  /** claude---(correcao-chao) teto da correção de Baumgarte deste contato (m/s); sem ele, CORRECAO_MAXIMA */
  readonly correcaoMaxima?: number;
  // claude---(contensou)
  /** ponta: raio do contato (m), pressão e teto do raio de giro (ponta solta). Liga o atrito de Contensou */
  readonly contensou?: { readonly raio: number; readonly pressao: Pressao; readonly tetoGiro: number };
  // claude---(f2b-ligar)
  /** par macio (borracha × ABS ou zamak): mola-amortecedor na normal (soft step); sem = rígido, como antes */
  readonly macio?: DescricaoMacia;
  /** claude---(f2b-ligar) o par de corpos tem algum ponto macio: nenhum ponto dele quica no especulativo (alvo s/h) */
  readonly parMacio?: boolean;
  /** claude---(arcade-choque) orçamento do par no passo, N·s (o mesmo objeto nos pontos do par; arcade-contatos.ts) */
  readonly tetoPar?: { readonly teto: number };
  /** claude---(arcade-feel) ponta: multiplica o F̂ do atrito de translação (arcade-contatos.ts, tracionarPonta); sem = 1 */
  readonly tracao?: number;
}

/** Normal da passada: impulso acumulado ≥ 0 até a velocidade-alvo. claude---(f2b-ligar) com o soft step do ponto
 * (RIGIDO: bit a bit o max(0, jn + mn·(alvo − vn)) de antes). */
export function passadaNormal(p: Preparado): void {
  const j = impulsoNormalMacio(p.jn, p.mn, dot(velocidadeRelativa(p), p.k.normal), p.alvo, p.mac);
  let novoJn = j;
  // claude---(arcade-choque) cada ponto só pega o que os outros pontos do par deixaram do orçamento; jnLivre = o pedido
  if (p.irmaos) {
    let outros = 0;
    for (const q of p.irmaos) if (q !== p) outros += q.jn;
    novoJn = Math.min(j, Math.max(0, (p.k.tetoPar as { teto: number }).teto - outros));
    p.jnLivre = j;
  }
  aplicar(p, scale(p.k.normal, novoJn - p.jn));
  p.jn = novoJn;
}

/** Atrito de Coulomb no disco |jt| ≤ μ·jn·F̂. claude---(f2b-ligar) em bloco: o j que minimiza a energia no disco, na
 * métrica da K tangente inteira (Moreau 1988; atrito-bloco.ts); a projeção radial de antes criava energia com K
 * anisotrópica. Com k12 = 0 (ou ruído) e m1 = m2, bit a bit o grampo radial. */
export function passadaAtrito(p: Preparado): void {
  const vc = velocidadeRelativa(p);
  const limiteT = p.k.atrito * p.jn * p.fator; // claude---(contensou) F̂ = 1 sem Contensou: o mesmo número de antes
  const [a1, a2] = atritoDisco(p.j1, p.j2, dot(vc, p.t1), dot(vc, p.t2), p.m1, p.m2, p.k12, limiteT);
  aplicar(p, add(scale(p.t1, a1 - p.j1), scale(p.t2, a2 - p.j2)));
  p.j1 = a1;
  p.j2 = a2;
}

/** Atrito de giro em torno da normal, |js| ≤ μ·jn·raioGiro. */ // claude---(f2b-ligar)
export function passadaGiro(p: Preparado): void {
  const { a, b, normal: n } = p.k;
  const limite = p.k.atrito * p.jn * p.raioGiro; // claude---(contensou)
  const w = b ? sub(omega(a), omega(b)) : omega(a);
  const novoJs = Math.max(-limite, Math.min(limite, p.js - p.mGiro * dot(w, n)));
  a.L = add(a.L, scale(n, novoJs - p.js));
  if (b) b.L = sub(b.L, scale(n, novoJs - p.js));
  p.js = novoJs;
}

function passada(p: Preparado): void {
  passadaNormal(p);
  passadaAtrito(p);
  passadaGiro(p);
}

/** Resolve os contatos juntos e devolve o impulso normal de cada um no passo, N·s.
 * claude---(manifold) ganchos (sem ganchos, o laço de antes): ver GanchosLaco no fim do arquivo. */
export function resolverContatos(contatos: readonly ContatoImpulso[], dt: number, ganchos: GanchosLaco = {}): number[] {
  const preparados = contatos.map((k) => preparar(k, dt));
  ligarIrmaos(preparados); // claude---(arcade-choque) sem orçamento, nada
  const { inicio, antes, fim } = ganchos; // claude---(manifold)
  if (inicio) preparados.forEach((p, i) => aquecer(p, inicio[i] ?? null)); // claude---(manifold)
  antes?.(preparados); // claude---(manifold)
  for (let it = 0; it < ITERACOES; it++) for (const p of preparados) passada(p);
  restituir(preparados); // claude---(f2b-ligar) só age nos pares com ponto macio (salto > 0)
  if (fim) for (const p of preparados) fim.push({ jn: p.jn, jt: add(scale(p.t1, p.j1), scale(p.t2, p.j2)) }); // claude---(manifold)
  if (ganchos.livres) for (const p of preparados) ganchos.livres.push(p.irmaos ? p.jnLivre : p.jn); // claude---(arcade-choque)
  ganchos.depois?.(preparados); // claude---(arcade-choque)
  return preparados.map((p) => p.jn);
}

/** Correção de penetração na posição (contatos com correcaoNaPosicao, menos os macios): separa os dois ao longo da
 * normal, β da penetração acima da folga, dividido pelo inverso das massas. Chamar depois de integrar. */
export function corrigirPosicoes(contatos: readonly ContatoImpulso[]): void {
  for (const k of contatos) {
    if (!k.correcaoNaPosicao || k.profundidade <= FOLGA || k.macio) continue; // claude---(f2b-ligar) a penetração do macio é física
    const ia = 1 / k.a.spec.massa, ib = k.b ? 1 / k.b.spec.massa : 0;
    const d = (BETA * (k.profundidade - FOLGA)) / (ia + ib);
    k.a.p = add(k.a.p, scale(k.normal, d * ia));
    if (k.b) k.b.p = sub(k.b.p, scale(k.normal, d * ib));
  }
}

// claude---(manifold) ganchos do manifold e do warm start (warm-start.ts, bloco.ts)
/** Impulso de um contato: normal (N·s) e tangente (vetor do mundo, N·s; a base tangente muda com a normal). */
export interface Aquecimento { readonly jn: number; readonly jt: Vec3 }

export interface GanchosLaco {
  /** impulso de partida de cada contato (warm start), aplicado depois de preparar todos; null = do zero */
  readonly inicio?: readonly (Aquecimento | null)[];
  /** depois do warm start, antes das passadas (a solução em bloco do manifold: lê k, rA, rB, alvo; escreve jn) */
  readonly antes?: (preparados: readonly Preparado[]) => void;
  /** recebe o impulso final de cada contato, na ordem dos contatos */
  readonly fim?: Aquecimento[];
  /** claude---(arcade-choque) recebe o impulso normal que cada contato pediu sem o orçamento do par (o VFX do choque) */
  readonly livres?: number[];
  /** claude---(arcade-choque) chamado com todos os contatos resolvidos, antes de integrar (as regras de giro) */
  readonly depois?: (preparados: readonly Preparado[]) => void;
}

// claude---(arcade-choque) os pontos com o mesmo objeto tetoPar se enxergam (ordem dos contatos: determinístico)
function ligarIrmaos(preparados: readonly Preparado[]): void {
  const grupos = new Map<object, Preparado[]>();
  for (const p of preparados) {
    if (!p.k.tetoPar) continue;
    const g = grupos.get(p.k.tetoPar);
    if (g) g.push(p); else grupos.set(p.k.tetoPar, [p]);
  }
  for (const g of grupos.values()) for (const p of g) p.irmaos = g;
}

/** Começa o contato do impulso dado: a tangente vai para a base desta normal; a passada limita depois. */
function aquecer(p: Preparado, g: Aquecimento | null): void {
  if (!g) return;
  p.jn = g.jn;
  p.j1 = dot(g.jt, p.t1);
  p.j2 = dot(g.jt, p.t2);
  aplicar(p, add(scale(p.k.normal, p.jn), add(scale(p.t1, p.j1), scale(p.t2, p.j2))));
}
