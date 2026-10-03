// claude---(arena-lab)
// O chão do estádio de laboratório: relevo analítico (perfil radial + cristas), com altura e normal exatas,
// sem grade; e a parede como sólido à parte (parede-lab.ts), que o contatos-passo.ts acha pelo `parede`.
// Os parâmetros chegam prontos (senos, cossenos e tangentes feitos na compilação, no content): o laço só
// faz + − × ÷ e √. São números simples (JSON), então o replay os grava e reproduz o mesmo chão.

import { v, UP } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Chao } from './chao.ts';
import type { CristaLab, Derivada, PerfilLab } from './perfil-lab.ts';
import { formaCrista, multiplicadorEntalhes, perfil } from './perfil-lab.ts';
import type { ParedeLab, ParedeLabParams } from './parede-lab.ts';

export interface ParametrosLab {
  readonly perfil: PerfilLab;
  readonly cristas: readonly CristaLab[];
  /** null: sem parede (sai quem passar do raio de fora) */
  readonly parede: ParedeLabParams | null;
}

export interface ChaoLab extends Chao {
  readonly parametros: ParametrosLab;
  /** a parede montada (pé no raio do piso, na altura do piso ali), ou null */
  readonly parede: ParedeLab | null;
}

/** A parede analítica de um chão, se ele tiver uma (o BB-10, em grade, não tem). */
export const paredeDoChao = (chao: Chao): ParedeLab | null => (chao as Partial<ChaoLab>).parede ?? null;

export function criarChaoLab(p: ParametrosLab): ChaoLab {
  const a: Derivada = { valor: 0, deriv: 0 }, b: Derivada = { valor: 0, deriv: 0 };
  const grad = { h: 0, hx: 0, hz: 0 };

  // altura e gradiente em (x, z): h_r e h_θ, depois ∂/∂x = h_r·x/r − h_θ·z/r², ∂/∂z = h_r·z/r + h_θ·x/r²
  function avaliar(x: number, z: number): typeof grad {
    const r = Math.sqrt(x * x + z * z);
    perfil(p.perfil, r, a);
    let h = a.valor, hr = a.deriv, ht = 0;
    if (r < p.perfil.raioPiso) {
      for (const c of p.cristas) {
        formaCrista(c, r - c.raio, a);
        if (a.valor === 0 && a.deriv === 0) continue;
        multiplicadorEntalhes(c, x, z, r, b);
        h += c.altura * a.valor * b.valor;
        hr += c.altura * a.deriv * b.valor;
        ht += c.altura * a.valor * b.deriv;
      }
    }
    grad.h = h;
    if (r < 1e-12) { grad.hx = 0; grad.hz = 0; return grad; }
    grad.hx = (hr * x) / r - (ht * z) / (r * r);
    grad.hz = (hr * z) / r + (ht * x) / (r * r);
    return grad;
  }

  const raio = p.perfil.raioPiso;
  const parede: ParedeLab | null = p.parede && { ...p.parede, raio, base: perfil(p.perfil, raio, { valor: 0, deriv: 0 }).valor };
  return {
    parametros: p,
    parede,
    altura: (x, z) => avaliar(x, z).h,
    normal(x, z): Vec3 {
      const g = avaliar(x, z);
      if (g.hx === 0 && g.hz === 0) return UP;
      const l = Math.sqrt(g.hx * g.hx + 1 + g.hz * g.hz);
      return v(-g.hx / l, 1 / l, -g.hz / l);
    },
  };
}
