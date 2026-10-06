// claude---(a1-colunas)
// Leituras do mundo: o hash do estado inteiro, a inclinação do eixo e o fundo da ponta (saíram de mundo.ts pelo limite de 200 linhas).
import { add, dot, v, UP } from '../core/vec3.ts';
import { acos } from '../core/trig/index.ts'; // claude---(troca-trig) trig própria
import { rotate } from '../core/quat.ts';
import { hashNumeros } from '../core/hash.ts';
import type { Corpo } from './corpo.ts';
import { eixo } from './corpo.ts';
import type { Mundo } from './mundo.ts';
import { DT } from './passo-fixo.ts';
import { numerosPosRodada } from './mesa.ts'; // claude---(pos-rodada)
import { numerosDoCache } from './warm-start.ts';

/** Hash do estado inteiro: tick, PRNG e cada corpo. */
export function hashMundo(m: Mundo): string {
  const numeros: number[] = [m.tick, m.prng.estado];
  for (const c of m.corpos) {
    numeros.push(c.ativo ? 1 : 0, c.p.x, c.p.y, c.p.z, c.v.x, c.v.y, c.v.z, c.q.x, c.q.y, c.q.z, c.q.w, c.L.x, c.L.y, c.L.z);
  }
  // claude---(sim-beys) vazio no solo: os hashes do 1A não mudam
  numeros.push(...[...m.emContato].sort((x, y) => x - y));
  if (m.contato.warmStart) numeros.push(...numerosDoCache(m.cacheContatos)); // claude---(manifold) estado entre ticks
  if (m.dt !== DT) numeros.push(m.dt); // claude---(passo-configuravel) os replays a 2 kHz não mudam
  if (m.ganchos.numerosDoEstado) numeros.push(...m.ganchos.numerosDoEstado()); // claude---(a2-ganchos) as regras e o estado delas; vazio sem regras
  numeros.push(...numerosPosRodada(m.posRodada, m.fora)); // claude---(pos-rodada) vazio sem a opção
  if (m.ganchos.numerosDoCenario) numeros.push(...m.ganchos.numerosDoCenario()); // claude---(a2-ganchos) a crista (hash-mesa-fila); vazio sem a opção
  return hashNumeros(numeros);
}

/** Ângulo do eixo com a vertical, rad. */
export const inclinacao = (c: Corpo): number => {
  const cosseno = Math.max(-1, Math.min(1, dot(eixo(c), UP)));
  return acos(cosseno); // claude---(troca-trig)
};

/** Ponto mais baixo do fundo da ponta no mundo (para trilhas). */
export const fundoDaPonta = (c: Corpo) => add(c.p, rotate(c.q, v(0, -c.spec.l, 0)));
