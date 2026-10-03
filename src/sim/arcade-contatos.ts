// claude---(arcade-choque)
// Onde as regras arcade (arcade.ts, o contrato) entram no passo: nos contatos antes do solver e no giro depois dele.
// Sem regras, nada muda (os mesmos objetos, nenhuma conta). Por quê: vault claude/beyblade/fisica/primeiro-choque.
import { add, cross, dot, scale } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Corpo } from './corpo.ts';
import { eixo } from './corpo.ts';
import type { ContatoImpulso, GanchosLaco } from './impulsos.ts';
import type { RegrasArcade } from './arcade.ts';

/** Força do choque: os pontos do par [inicio, fim da lista) dividem um orçamento de F·dt no passo (o objeto `tetoPar`
 * é o mesmo para todos; cada ponto só pega o que os outros deixaram, na passada normal de impulsos.ts). */
export function limitarChoque(contatos: ContatoImpulso[], inicio: number, regras: RegrasArcade, dt: number): void {
  if (regras.forcaChoque === null || contatos.length <= inicio) return;
  const tetoPar = { teto: regras.forcaChoque * dt };
  for (let i = inicio; i < contatos.length; i++) contatos[i] = { ...(contatos[i] as ContatoImpulso), tetoPar };
}

/**
 * Regras de giro (ponta e pancada): depois das passadas, o torque em torno do eixo que cada contato aplicou em cada corpo,
 * ((r × J) + js·n)·e. Se ele tirou giro, (1 − fator) disso volta. Ponta (o contato com Contensou) → giroPonta; bey × bey →
 * giroPancada; roda e parede ficam físicas. Só L ao longo do eixo muda: o movimento, a inclinação e o empurrão não.
 * Ganho de giro (o roubo do sentido oposto) fica como está. A perda das pontas de ataque é sobretudo o atrito de
 * translação no ponto fora do eixo (a ponta inclinada encosta na borda da face), não o torque μ·N·raioGiro: por isso o
 * torque é medido no contato inteiro.
 */
export function ganchosDeGiro(regras: RegrasArcade): Pick<GanchosLaco, 'depois'> {
  const { giroPonta: ponta, giroPancada: pancada } = regras;
  if (ponta === null && pancada === null) return {};
  return {
    depois: (ps) => {
      for (const p of ps) {
        const k = p.k, fator = k.b ? pancada : k.contensou ? ponta : null;
        if (fator === null || (p.jn === 0 && p.js === 0)) continue;
        const J = add(scale(k.normal, p.jn), add(scale(p.t1, p.j1), scale(p.t2, p.j2)));
        devolver(k.a, add(cross(p.rA, J), scale(k.normal, p.js)), fator);
        if (k.b) devolver(k.b, scale(add(cross(p.rB, J), scale(k.normal, p.js)), -1), fator);
      }
    },
  };
}

function devolver(c: Corpo, dL: Vec3, fator: number): void {
  const e = eixo(c), d = dot(dL, e);
  if (d * dot(c.L, e) >= 0) return; // ganhou giro (ou zero): fica
  c.L = add(c.L, scale(e, -(1 - fator) * d));
}
