// claude---(f2b-ligar)
// Restituição dos pares com ponto macio, depois das passadas (a ordem do Box2D v3.1.1, b2ApplyRestitution em
// contact_solver.c): a mola macia dá só a complacência (ζ fixo, macio-par.ts), e o quique do e(v) do par vem aqui,
// no tick em que um ponto que se aproximava (salto > 0, preparar.ts) levou impulso nas passadas. Com a massa normal
// rígida (sem γ, como o Box2D): o ponto isolado sai com o salto exato.
// Num par de vários pontos, o grupo inteiro do par (pontos com parMacio, mesmo par de corpos, contíguos) é resolvido
// em bloco (bloco.ts, rígido) com o alvo de cada ponto (alvoDoSalto): o salto nos que se aproximavam e encostaram,
// o das passadas nos que não encostaram, e min(0, −vn0) nos outros, o teto de Stewart (SIAM Review 42(1), 2000).
// Todo ponto com impulso sai com vn ≤ −vn0, logo ΔE = Σ J·(vn0 + vn)/2 ≤ 0 sem atrito (tests/sim/macio-energia.test.ts).
// Sem solução em bloco, Gauss-Seidel.
// Medido e descartado: o salto com o soft step do ponto (K + γ) converge para vn = salto − γ·jn e erra o e de −91% a
// +73% quando o ponto já penetra (docs/superpowers/plans/2026-10-02-f2b-ligar.md).
// Só + − × ÷ (regra 7).

import { dot, scale } from '../core/vec3.ts';
import type { Preparado } from './preparar.ts';
import { aplicar, velocidadeRelativa } from './preparar.ts';
import { RIGIDO } from './macio.ts';
import { resolverBloco } from './bloco.ts';

const ITERACOES = 4;

/**
 * Alvo de cada ponto no salto: o salto nos que se aproximavam e levaram impulso; nos que se aproximavam sem encostar,
 * o alvo das passadas (s/h no especulativo) até 0, para não quicar à distância; nos outros, até o teto de Stewart.
 * Todo ponto com impulso sai com vn ≤ −vn0.
 */
const alvoDoSalto = (p: Preparado): number => (p.salto > 0 && p.jn > 0 ? p.salto : Math.min(p.alvo, p.salto > 0 ? 0 : p.salto));

function gaussSeidel(ps: readonly Preparado[], alvos: readonly number[]): void {
  for (let it = 0; it < ITERACOES; it++) {
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i] as Preparado;
      const vn = dot(velocidadeRelativa(p), p.k.normal);
      const novo = Math.max(0, p.jn + p.mn * ((alvos[i] as number) - vn));
      aplicar(p, scale(p.k.normal, novo - p.jn));
      p.jn = novo;
    }
  }
}

function restituirGrupo(g: readonly Preparado[]): void {
  if (!g.some((p) => p.salto > 0 && p.jn > 0)) return;
  const alvos = g.map(alvoDoSalto);
  if (g.length === 1) return gaussSeidel(g, alvos);
  const rigidos = g.map((p, i) => ({ ...p, alvo: alvos[i] as number, mac: RIGIDO }));
  if (!resolverBloco(rigidos)) return gaussSeidel(g, alvos);
  g.forEach((p, i) => { p.jn = (rigidos[i] as Preparado).jn; });
}

export function restituir(ps: readonly Preparado[]): void {
  let i = 0;
  while (i < ps.length) {
    const p = ps[i] as Preparado;
    if (!p.k.parMacio) { i++; continue; }
    let f = i + 1;
    while (f < ps.length && (ps[f] as Preparado).k.parMacio && (ps[f] as Preparado).k.a === p.k.a && (ps[f] as Preparado).k.b === p.k.b) f++;
    restituirGrupo(ps.slice(i, f));
    i = f;
  }
}
