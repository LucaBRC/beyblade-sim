// claude---(manifold)
// Manifold roda × estádio: até cfg.maxPontos pontos do contorno no chão. Cada círculo do casco do perfil
// é amostrado como em contato-roda-chao.ts; os máximos locais da penetração ao longo do círculo (um no
// fundo e outro na parede, por exemplo) são refinados até a tangência; os pontos saem do mais fundo para o
// mais raso, fora do lobo (ângulo no quadro do bey × altura do círculo) dos já escolhidos. Cada um tem a
// normal do chão ali, sem a parte na tangente da borda (contato-roda-chao.ts), e o material do bey.

import { v, add, sub, scale, dot, len, cross, norm } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import { rotate, conj } from '../core/quat.ts';
import { atan2, cos, sen } from '../core/trig/index.ts'; // claude---(troca-trig) trig própria
import type { FaixaContorno } from './bey-spec.ts';
import type { Chao } from './chao.ts';
import type { Corpo } from './corpo.ts';
import { eixo } from './corpo.ts';
import { cascoDoPerfil, materialNoAngulo } from './contorno.ts';
import type { ContatoRoda } from './contato-roda-chao.ts';
import type { Candidato, ConfigContato } from './manifold.ts';
import { escolher, ganha } from './manifold.ts';

const AMOSTRAS = 32;
const REFINOS = 3;
/** máximo local mais raso que isso não é refinado: entre duas amostras (π/32) o refino ganha no máximo
 * R·(1 − cos(π/32)) ≈ 0,1 mm (R = 22 mm); fora da folga, não chega a tocar */
const SEM_REFINO = 0.0002;
const COS = Array.from({ length: AMOSTRAS }, (_, k) => cos((2 * Math.PI * k) / AMOSTRAS));
const SEN = Array.from({ length: AMOSTRAS }, (_, k) => sen((2 * Math.PI * k) / AMOSTRAS));
/** rascunho das profundidades de um círculo (reusado: o sim roda numa thread só e não reentra aqui) */
const PROFUNDIDADES = new Float64Array(AMOSTRAS);

interface PontoCirculo extends Candidato {
  readonly ponto: Vec3;
  readonly faixa: FaixaContorno;
}

function penetracao(chao: Chao, p: Vec3): number {
  return (chao.altura(p.x, p.z) - p.y) * chao.normal(p.x, p.z).y;
}

export function contatosRodaChao(c: Corpo, chao: Chao, cfg: ConfigContato): ContatoRoda[] {
  const u = eixo(c);
  const ex = rotate(c.q, v(1, 0, 0));
  const ez = rotate(c.q, v(0, 0, 1));
  const candidatos: PontoCirculo[] = [];
  cascoDoPerfil(c.spec).forEach((circulo, ci) => {
    const centro = add(c.p, scale(u, circulo.y - c.spec.l));
    const R = circulo.raio;
    const naBorda = (k: number): Vec3 => add(centro, add(scale(ex, R * (COS[k] as number)), scale(ez, R * (SEN[k] as number))));
    const d = PROFUNDIDADES;
    for (let k = 0; k < AMOSTRAS; k++) d[k] = penetracao(chao, naBorda(k));
    for (let k = 0; k < AMOSTRAS; k++) {
      const antes = (k + AMOSTRAS - 1) % AMOSTRAS, depois = (k + 1) % AMOSTRAS;
      const dk = d[k] as number;
      if (dk < -SEM_REFINO || !ganha(dk, k, d[antes] as number, antes) || !ganha(dk, k, d[depois] as number, depois)) continue;
      let fundo = dk, ponto = naBorda(k);
      // refino até a tangência, como em contato-roda-chao.ts
      for (let it = 0; it < REFINOS; it++) {
        const n = chao.normal(ponto.x, ponto.z);
        const lateral = sub(n, scale(u, dot(n, u)));
        const s = len(lateral);
        if (s <= 1e-9) break;
        const refinado = sub(centro, scale(lateral, R / s));
        const dr = penetracao(chao, refinado);
        if (dr < fundo) break;
        fundo = dr; ponto = refinado;
      }
      if (fundo <= 0) continue;
      const b = rotate(conj(c.q), sub(ponto, c.p));
      candidatos.push({ ponto, faixa: circulo.faixa, valor: fundo, ordem: ci * AMOSTRAS + k, ang: atan2(b.z, b.x), y: circulo.y });
    }
  });
  return escolher([], candidatos, cfg).map((k) => {
    const b = rotate(conj(c.q), sub(k.ponto, c.p));
    const tangente = cross(u, sub(k.ponto, c.p));
    const t = len(tangente);
    let normal = chao.normal(k.ponto.x, k.ponto.z);
    if (t > 1e-12) normal = norm(sub(normal, scale(tangente, dot(normal, tangente) / (t * t))));
    return { ponto: k.ponto, normal, profundidade: k.valor, material: materialNoAngulo(k.faixa, atan2(b.z, b.x)) };
  });
}
