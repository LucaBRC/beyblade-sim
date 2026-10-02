// claude---(coice-falso)
// Cenas do coice falso bey × bey: duas rodas lado a lado, paradas no ar (chão a 1 m), sem atrito e sem
// quique, só giro. A roda A tem um lobo (ou não); a B é circular. Cada passo devolve os pontos com impulso,
// com a velocidade normal de chegada separada em centros e no giro de cada uma (estado de antes do passo).
import { v, sub, dot, cross, scale } from '../../src/core/vec3.ts';
import type { Vec3 } from '../../src/core/vec3.ts';
import { fromAxisAngle } from '../../src/core/quat.ts';
import type { FaixaContorno, Material } from '../../src/sim/bey-spec.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { eixo, giro, omega } from '../../src/sim/corpo.ts';
import { criarMundo, passo, DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import type { Mundo } from '../../src/sim/mundo.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { specTeste } from './apoio.ts';

export const R0 = 0.022;

/** 8 faixas de 1 mm (15 a 23 mm); raio R0, mais h nas amostras [de, ate] (lobo), em n amostras por volta. */
export function contornoLobo(n: number, h = 0, de = -1, ate = -1, R = R0): FaixaContorno[] {
  return Array.from({ length: 8 }, (_, k) => {
    const y0 = 0.015 + k * 0.001;
    const raios = Array.from({ length: n }, (_, i) => (i >= de && i <= ate ? R + h : R));
    return { y0, y1: y0 + 0.001, raios, materiais: raios.map((): Material => 'metal') };
  });
}

export interface Roda {
  readonly contorno: FaixaContorno[];
  /** rad/s em torno do próprio eixo (+: ω no sentido do eixo) */
  readonly omega: number;
  /** inclinação do eixo em torno de z, rad */
  readonly inclinacao?: number;
  readonly x: number;
  readonly y?: number;
  /** inércia transversal, kg·m² (padrão a do specTeste; enorme = eixo que não bamboleia) */
  readonly I1?: number;
}

export function cenaDuasRodas(a: Roda, b: Roda): Mundo {
  const m = criarMundo({
    chao: criarChaoPlano(-1), semente: 1, materiais: tabelaUniforme({ atrito: 0, restituicao: 0 }),
    beys: [a, b].map((r) => specTeste({ contorno: r.contorno, ...(r.I1 === undefined ? {} : { I1: r.I1 }) })),
  });
  m.corpos.forEach((c, i) => {
    const r = i === 0 ? a : b;
    c.p = v(r.x, 0.1 + (r.y ?? 0), 0);
    c.q = fromAxisAngle(v(0, 0, 1), r.inclinacao ?? 0);
    c.v = v(0, 0, 0);
    const u = eixo(c);
    c.L = v(u.x * c.spec.I3 * r.omega, u.y * c.spec.I3 * r.omega, u.z * c.spec.I3 * r.omega);
    c.ativo = true;
  });
  return m;
}

export interface PontoComImpulso {
  readonly tick: number;
  readonly jn: number;
  readonly normal: Vec3;
  readonly vnCentros: number;
  /** (ω_a × r_a)·n e −(ω_b × r_b)·n, m/s */
  readonly vnGiroA: number;
  readonly vnGiroB: number;
  /** só o giro de b em torno do próprio eixo, −((giro_b·eixo_b) × r_b)·n (sem o bamboleio), m/s */
  readonly vnEixoB: number;
}

/** Um passo; devolve os pontos bey × bey com impulso, com vn0 do estado de antes (v com a gravidade do tick). */
export function passoComPontos(m: Mundo): PontoComImpulso[] {
  const antes = m.corpos.map((c) => ({ ...c, v: v(c.v.x, c.v.y - GRAVIDADE * DT, c.v.z) })) as Corpo[];
  const tick = m.tick;
  passo(m);
  const { coleta, impulsos } = m.ultimoPasso!;
  const [a, b] = antes as [Corpo, Corpo];
  const out: PontoComImpulso[] = [];
  for (const par of coleta.pares) {
    for (let k = par.inicio; k < par.fim; k++) {
      const jn = impulsos[k] as number;
      if (jn <= 0) continue;
      const { ponto, normal } = coleta.contatos[k]!;
      out.push({
        tick, jn, normal, vnCentros: dot(sub(a.v, b.v), normal),
        vnGiroA: dot(cross(omega(a), sub(ponto, a.p)), normal), vnGiroB: -dot(cross(omega(b), sub(ponto, b.p)), normal),
        vnEixoB: -dot(cross(scale(eixo(b), giro(b)), sub(ponto, b.p)), normal),
      });
    }
  }
  return out;
}
