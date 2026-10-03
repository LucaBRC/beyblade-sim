// claude---(manifold)
// Warm starting (Catto, GDC 2006; Box2D v3 contact.c): cada ponto do manifold começa o passo com o impulso
// do ponto casado no passo anterior, e o laço só corrige a diferença. O Box2D casa por id de feição; aqui a
// roda gira 0,25 rad por passo a 500 rad/s, então um id do contorno (faixa, setor) não persiste: o ponto novo
// casa com o antigo mais perto no mundo, a menos de cfg.raioCasamento, dentro do mesmo par de corpos e com a
// normal quase igual. O casamento é guloso na ordem dos pontos novos (determinístico); o cache de um par
// some quando o par se separa (o cache novo só tem os pares que se tocaram neste passo).

import { sub, len, dot, scale } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Aquecimento, ContatoImpulso, GanchosLaco, Preparado } from './impulsos.ts';
import { resolverContatos } from './impulsos.ts';
import type { ConfigContato } from './manifold.ts';
import { resolverBloco, residuo, novoDiagnostico } from './bloco.ts';
import type { DiagnosticoBloco } from './bloco.ts';
import { velocidadeNoPonto } from './corpo.ts';
import { RIGIDO } from './macio.ts'; // claude---(f2b-ligar)
import { cos } from '../core/trig/index.ts'; // claude---(troca-trig) trig própria

/** Pontos de um par no passo: contatos[inicio, fim) da lista do passo. */
export interface Grupo {
  readonly chave: number;
  readonly inicio: number;
  readonly fim: number;
}

export interface Guardado extends Aquecimento {
  readonly ponto: Vec3;
  readonly normal: Vec3;
}

/** Impulsos do passo anterior por par (chave do grupo). Só se consulta por chave: a ordem do Map não importa. */
export type CacheContatos = ReadonlyMap<number, readonly Guardado[]>;

/**
 * O cache como números para o hash do mundo (com o warm start ligado ele é estado entre ticks): os pares em
 * ordem de chave e, de cada ponto, ponto, normal, jn e jt. A ordem do Map não entra.
 */
export function numerosDoCache(cache: CacheContatos): number[] {
  const out: number[] = [];
  for (const chave of [...cache.keys()].sort((x, y) => x - y)) {
    const pontos = cache.get(chave) as readonly Guardado[];
    out.push(chave, pontos.length);
    for (const g of pontos) out.push(g.ponto.x, g.ponto.y, g.ponto.z, g.normal.x, g.normal.y, g.normal.z, g.jn, g.jt.x, g.jt.y, g.jt.z);
  }
  return out;
}

/** normal antiga e nova a mais disso (cos 25°) não casam: o impulso guardado empurraria para o lado errado */
const NORMAL_MINIMA = cos((25 * Math.PI) / 180);

/** Impulso de partida de cada ponto novo: o do antigo casado (vezes o fator), ou null. */
export function casar(novos: readonly ContatoImpulso[], antigos: readonly Guardado[], cfg: ConfigContato): (Aquecimento | null)[] {
  const usado = antigos.map(() => false);
  return novos.map((k) => {
    let melhor = -1, dMelhor = cfg.raioCasamento;
    antigos.forEach((g, i) => {
      if (usado[i] || dot(g.normal, k.normal) < NORMAL_MINIMA) return;
      const d = len(sub(g.ponto, k.ponto));
      if (d < dMelhor) { melhor = i; dMelhor = d; }
    });
    if (melhor < 0) return null;
    usado[melhor] = true;
    const g = antigos[melhor] as Guardado;
    return { jn: g.jn * cfg.fatorWarmStart, jt: scale(g.jt, cfg.fatorWarmStart) };
  });
}

/**
 * Energia (revisão do Astra): sem atrito, o impulso normal J de um grupo muda a energia cinética de
 * ΔE = Σ Jᵢ·(vᵢ⁻ + vᵢ⁺)/2 (a energia é quadrática nas velocidades: ΔE = J·v⁻ + ½·JᵀKJ, e K·J = v⁺ − v⁻), e
 * todo ponto com Jᵢ > 0 sai com vᵢ⁺ = alvoᵢ. Então ΔE ≤ 0 se alvoᵢ ≤ −vᵢ⁻ em todo ponto que pode ficar ativo.
 * O quique (−e·v⁻, e ≤ 1) e o alvo especulativo (folga/dt) já cumprem isso nos pontos que se aproximam; um
 * ponto que já separava (v⁻ > 0) tinha alvo 0 e, empurrado de volta pelo acoplamento com os outros pontos,
 * criava energia (Stewart, SIAM Review 42(1), 2000: a restituição de Newton com contatos simultâneos pode
 * ganhar energia). Teto do alvo desses pontos: −v⁻ (podem voltar a se aproximar até a velocidade com que
 * separavam). Só nos grupos de 2 ou mais pontos; v⁻ é a do começo do passo, antes do warm start.
 */
function tetosDeSeparacao(contatos: readonly ContatoImpulso[], grupos: readonly Grupo[]): Map<number, number> {
  const tetos = new Map<number, number>();
  for (const g of grupos) {
    if (g.fim - g.inicio < 2) continue;
    for (let i = g.inicio; i < g.fim; i++) {
      const k = contatos[i] as ContatoImpulso;
      const va = velocidadeNoPonto(k.a, sub(k.ponto, k.a.p));
      const vn = dot(k.b ? sub(va, velocidadeNoPonto(k.b, sub(k.ponto, k.b.p))) : va, k.normal);
      if (vn > 0) tetos.set(i, -vn);
    }
  }
  return tetos;
}

/**
 * Resolve os contatos do passo com os ganchos do manifold: warm start nos grupos (se ligado) e solução em
 * bloco da normal dos grupos de 2 ou mais pontos (se o manifold está ligado; com cfg.bloco 'choque', só nos
 * grupos sem nenhum ponto casado, onde o warm start não ajuda). Devolve os impulsos normais, o cache novo e o
 * impulso de partida que o laço recebeu em cada contato (telemetria e testes).
 */
export function resolverManifold(
  contatos: readonly ContatoImpulso[], grupos: readonly Grupo[], cache: CacheContatos, cfg: ConfigContato, dt: number,
  diag: DiagnosticoBloco = novoDiagnostico(), extra: Pick<GanchosLaco, 'livres' | 'depois'> = {}, // claude---(arcade-choque)
): { impulsos: number[]; cache: CacheContatos; aquecimento: readonly (Aquecimento | null)[] } {
  const inicio: (Aquecimento | null)[] = contatos.map(() => null);
  if (cfg.warmStart) {
    for (const g of grupos) {
      const antigos = cache.get(g.chave);
      if (!antigos) continue;
      casar(contatos.slice(g.inicio, g.fim), antigos, cfg).forEach((a, i) => { inicio[g.inicio + i] = a; });
    }
  }
  const emBloco = cfg.manifold
    ? grupos.filter((g) => g.fim - g.inicio > 1 && (cfg.bloco === 'sempre' || inicio.slice(g.inicio, g.fim).every((a) => a === null)))
    : [];
  const tetos = cfg.manifold ? tetosDeSeparacao(contatos, grupos) : new Map<number, number>();
  let preparados: readonly Preparado[] = [];
  const antes = (ps: readonly Preparado[]): void => {
    preparados = ps;
    for (const [i, teto] of tetos) {
      const p = ps[i] as Preparado;
      if (p.mac === RIGIDO) p.alvo = Math.min(p.alvo, teto); // claude---(f2b-ligar) o teto cortaria a mola no rebote
    }
    for (const g of emBloco) resolverBloco(ps.slice(g.inicio, g.fim), diag);
  };
  const fim: Aquecimento[] = [];
  const impulsos = resolverContatos(contatos, dt, { ...(cfg.warmStart ? { inicio, fim } : {}), ...(emBloco.length || tetos.size ? { antes } : {}), ...extra });
  // o bloco roda uma vez, antes das passadas; o resíduo no fim confere o que as passadas (atrito) deixaram
  // claude---(arcade-choque) grupo com orçamento: o ponto preso no teto ainda se aproxima de propósito, não é resíduo
  for (const g of emBloco) if (!contatos[g.inicio]!.tetoPar) diag.residuoMaximo = Math.max(diag.residuoMaximo, residuo(preparados.slice(g.inicio, g.fim)));
  if (!cfg.warmStart) return { impulsos, cache, aquecimento: inicio };
  const novo = new Map<number, Guardado[]>();
  for (const g of grupos) {
    const pontos: Guardado[] = [];
    for (let i = g.inicio; i < g.fim; i++) {
      const k = contatos[i] as ContatoImpulso, f = fim[i] as Aquecimento;
      pontos.push({ ponto: k.ponto, normal: k.normal, jn: f.jn, jt: f.jt });
    }
    novo.set(g.chave, pontos);
  }
  return { impulsos, cache: novo, aquecimento: inicio };
}
