// claude---(sim-mundo)
// O mundo da simulação e o passo fixo de 2 kHz. Ordem do passo, para cada corpo ativo:
// gravidade → contato da ponta (impulsos) → arrasto do ar → posição → rotação livre exata → parada.

import { v, add, scale, dot, UP } from '../core/vec3.ts';
import { fromTo, rotate } from '../core/quat.ts';
import { criarPrng } from '../core/prng.ts';
import type { Prng } from '../core/prng.ts';
import { hashNumeros } from '../core/hash.ts';
import type { BeySpec } from './bey-spec.ts';
import type { Chao } from './chao.ts';
import type { Comando, Fato, LaunchParams } from './comandos.ts';
import { criarCorpo, eixo, giro, inercia } from './corpo.ts';
import type { Corpo } from './corpo.ts';
import { aplicarArrasto, resolverContatoChao } from './contato-chao.ts';
import { fluxoLivre } from './fluxo-livre.ts';
import { contatoRodaChao } from './contato-roda-chao.ts';
import { MODELOS } from './tips/index.ts';

export const DT = 1 / 2000;
export const GRAVIDADE = 9.81;
/** abaixo disso (rad/s) o bey é dado como parado */
export const GIRO_MINIMO = 5;

export interface Mundo {
  tick: number;
  readonly corpos: Corpo[];
  readonly chao: Chao;
  readonly fila: Comando[];
  readonly prng: Prng;
}

export function criarMundo(opcoes: { chao: Chao; beys: readonly BeySpec[]; semente: number }): Mundo {
  return { tick: 0, corpos: opcoes.beys.map(criarCorpo), chao: opcoes.chao, fila: [], prng: criarPrng(opcoes.semente) };
}

export function enfileirar(m: Mundo, c: Comando): void {
  if (c.tick < m.tick) throw new Error(`comando para o tick ${c.tick}, mas o mundo já está no ${m.tick}`);
  if (!m.corpos[c.corpo]) throw new Error(`comando para o corpo ${c.corpo}, que não existe`);
  m.fila.push(c);
}

function lancar(m: Mundo, c: Corpo, p: LaunchParams): void {
  const d = v(Math.cos(p.direcao), 0, Math.sin(p.direcao));
  const u = add(scale(d, Math.sin(p.inclinacao)), scale(UP, Math.cos(p.inclinacao)));
  const fundo = v(p.x, m.chao.altura(p.x, p.z) + p.alturaQueda, p.z);
  c.q = fromTo(UP, u);
  c.p = add(fundo, scale(u, c.spec.l));
  c.v = scale(d, p.velocidade);
  // giro direito (sentido +1) é horário visto de cima: ω aponta para baixo do eixo
  c.L = inercia(c, scale(u, -c.spec.sentido * p.omega));
  c.ativo = true;
  c.contato = null;
}

// claude---(sim-roda-chao) tombou = inclinado demais com o contorno no chão
/** acima disso (rad), com o contorno encostando no chão, o bey é dado como tombado */
export const INCLINACAO_TOMBO = (60 * Math.PI) / 180;

/** Avança um tick e devolve os fatos dele. */
export function passo(m: Mundo): Fato[] {
  const fatos: Fato[] = [];
  for (const cmd of m.fila.filter((c) => c.tick === m.tick)) {
    lancar(m, m.corpos[cmd.corpo] as Corpo, cmd.params);
    fatos.push({ tick: m.tick, tipo: 'lancou', corpo: cmd.corpo });
  }
  m.corpos.forEach((c, i) => {
    if (!c.ativo) return;
    c.v = v(c.v.x, c.v.y - GRAVIDADE * DT, c.v.z);
    const k = MODELOS[c.spec.ponta.forma].contato(c, m.chao);
    c.contato = k ? { ponto: k.ponto, normal: k.normal, N: resolverContatoChao(c, k, DT) } : null;
    aplicarArrasto(c, DT);
    c.p = add(c.p, scale(c.v, DT));
    c.q = fluxoLivre(c.q, c.L, c.spec.I1, c.spec.I3, DT);
    const tombou = inclinacao(c) > INCLINACAO_TOMBO && contatoRodaChao(c, m.chao) !== null;
    const motivo = Math.abs(giro(c)) < GIRO_MINIMO ? 'sem-giro' : tombou ? 'tombou' : null;
    if (motivo) {
      c.ativo = false;
      fatos.push({ tick: m.tick, tipo: 'parou', corpo: i, motivo });
    }
  });
  m.tick++;
  return fatos;
}

/** Hash do estado inteiro: tick, PRNG e cada corpo. */
export function hashMundo(m: Mundo): string {
  const numeros: number[] = [m.tick, m.prng.estado];
  for (const c of m.corpos) {
    numeros.push(c.ativo ? 1 : 0, c.p.x, c.p.y, c.p.z, c.v.x, c.v.y, c.v.z, c.q.x, c.q.y, c.q.z, c.q.w, c.L.x, c.L.y, c.L.z);
  }
  return hashNumeros(numeros);
}

/** Ângulo do eixo com a vertical, rad. */
export const inclinacao = (c: Corpo): number => {
  const cosseno = Math.max(-1, Math.min(1, dot(eixo(c), UP)));
  return Math.acos(cosseno);
};

/** Ponto mais baixo do fundo da ponta no mundo (para trilhas). */
export const fundoDaPonta = (c: Corpo) => add(c.p, rotate(c.q, v(0, -c.spec.l, 0)));

