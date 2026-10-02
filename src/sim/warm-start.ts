// claude---(manifold)
// Warm starting (Catto, GDC 2006; Box2D v3 contact.c): cada ponto do manifold começa o passo com o impulso
// do ponto casado no passo anterior, e o laço só corrige a diferença. O Box2D casa por id de feição; aqui a
// roda gira 0,25 rad por passo a 500 rad/s, então um id do contorno (faixa, setor) não persiste: o ponto novo
// casa com o antigo mais perto no mundo, a menos de cfg.raioCasamento, dentro do mesmo par de corpos e com a
// normal quase igual. O casamento é guloso na ordem dos pontos novos (determinístico); o cache de um par
// some quando o par se separa (o cache novo só tem os pares que se tocaram neste passo).

import { sub, len, dot, scale } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Aquecimento, ContatoImpulso, Preparado } from './impulsos.ts';
import { resolverContatos } from './impulsos.ts';
import type { ConfigContato } from './manifold.ts';
import { resolverBloco } from './bloco.ts';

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

/** normal antiga e nova a mais disso (cos 25°) não casam: o impulso guardado empurraria para o lado errado */
const NORMAL_MINIMA = Math.cos((25 * Math.PI) / 180);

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
 * Resolve os contatos do passo com os ganchos do manifold: warm start nos grupos (se ligado) e solução em
 * bloco da normal dos grupos de 2 ou mais pontos (se o manifold está ligado; com cfg.bloco 'choque', só nos
 * grupos sem nenhum ponto casado, onde o warm start não ajuda). Devolve os impulsos normais e o cache novo.
 */
export function resolverManifold(
  contatos: readonly ContatoImpulso[], grupos: readonly Grupo[], cache: CacheContatos, cfg: ConfigContato, dt: number,
): { impulsos: number[]; cache: CacheContatos } {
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
  const antes = (ps: readonly Preparado[]): void => { for (const g of emBloco) resolverBloco(ps.slice(g.inicio, g.fim)); };
  const fim: Aquecimento[] = [];
  const impulsos = resolverContatos(contatos, dt, { ...(cfg.warmStart ? { inicio, fim } : {}), ...(emBloco.length ? { antes } : {}) });
  if (!cfg.warmStart) return { impulsos, cache };
  const novo = new Map<number, Guardado[]>();
  for (const g of grupos) {
    const pontos: Guardado[] = [];
    for (let i = g.inicio; i < g.fim; i++) {
      const k = contatos[i] as ContatoImpulso, f = fim[i] as Aquecimento;
      pontos.push({ ponto: k.ponto, normal: k.normal, jn: f.jn, jt: f.jt });
    }
    novo.set(g.chave, pontos);
  }
  return { impulsos, cache: novo };
}
