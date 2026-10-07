// claude---(atributos-v3)
// Índice de design das peças; calculado uma vez na compilação, nunca no passo físico.
import type { BeySpec, PontaSpec } from '../sim/bey-spec.ts';
import type { AtributosArcade } from '../regras/arcade.ts';
import type { TipoBey } from './tipos.ts';
// claude---(tirar-ponta-solta) o termo da ponta solta (livre) saiu de apoio()
import { sen } from '../core/trig/index.ts';

export interface DescritoresV3 { readonly J: number; readonly H: number; readonly T: number; readonly A: number; readonly D: number; readonly E: number }
type Apoio = Pick<DescritoresV3, 'A' | 'D' | 'E'>;

function apoio(p: PontaSpec): Apoio {
  const r = p.raio * 1000, e = r * sen(10 * Math.PI / 180);
  const g = p.atrito * p.atrito / (p.atrito * p.atrito + 0.25);
  const q = p.atrito * p.raioGiro * 1000;
  const livre = p.estabilidadeLivre ?? 0; // claude---(tirar-ponta-solta) o mesmo bônus de antes, agora dado de design
  const perda = 0.20 * q / (q + 0.05);
  switch (p.forma) {
    case 'flat': return { A: 0.55 + 0.35 * r / (r + 1), D: 0.35 + 0.9 * g / (r + 1), E: 0.25 - perda + livre };
    case 'borracha': return { A: 0.45 + 0.5 * r / (r + 1), D: 0.35 + 0.9 * g / (r + 1), E: 0.05 - perda + livre };
    case 'bola': return { A: 0.10 + 0.15 * e / (e + 1), D: 0.75, E: 0.55 - perda + livre };
    case 'afiada': return { A: 0.05 + 0.20 * g, D: 0.25 + 0.60 * g, E: 0.75 - perda + livre };
  }
}

/** Média por intervalo de giro 0–600 rad/s; não é média temporal. */
export function apoioV3(ponta: PontaSpec): Apoio {
  let p = ponta, alto = 600;
  const soma = { A: 0, D: 0, E: 0 };
  for (;;) {
    const baixo = p.troca ? Math.min(alto, Math.max(0, p.troca.abaixoDe)) : 0;
    const a = apoio(p), peso = (alto - baixo) / 600;
    soma.A += peso * a.A; soma.D += peso * a.D; soma.E += peso * a.E;
    if (!p.troca) return soma;
    alto = baixo; p = p.troca.ponta;
  }
}

export function descritoresV3(spec: BeySpec): DescritoresV3 {
  let soma = 0, altura = 0;
  for (const f of spec.contorno) {
    if (Math.max(...f.raios) < 0.9 * spec.roda.raio) continue;
    const media = f.raios.reduce((s, r) => s + r, 0) / f.raios.length;
    const variancia = f.raios.reduce((s, r) => s + (r - media) ** 2, 0) / f.raios.length;
    const h = f.y1 - f.y0;
    soma += h * Math.sqrt(variancia) / media; altura += h;
  }
  const u = altura > 0 ? soma / altura : 0;
  return { J: 4 * (spec.I3 - 12e-6) / (spec.I3 + 12e-6), H: 4 * (0.019 - spec.l) / (0.019 + spec.l),
    T: (u - 0.03) / (u + 0.03), ...apoioV3(spec.ponta) };
}

export function notasV3(spec: BeySpec, tipo: TipoBey): AtributosArcade {
  const { J, H, T, A, D, E } = descritoresV3(spec);
  const nota = (z: number): number => 5 + 5 * z / Math.sqrt(1 + z * z);
  return {
    atk: nota(0.35 * J + 0.45 * T + 1.20 * (A - 0.40) + (tipo === 'ataque' ? 0.10 : 0)),
    def: nota(0.30 * J + 0.35 * H - 0.30 * T + 1.80 * (D - 0.50) - 0.30 * A + (tipo === 'defesa' ? 0.10 : 0)),
    sta: nota(0.95 * J + 1.20 * (E - 0.50) - 0.70 * (A - 0.40) + (tipo === 'stamina' ? 0.10 : 0)),
  };
}

/** Único ponto da conversão: ajustes são aplicados às notas antes de entrar no sim. */
// claude---(atributos-v4) T5: `kSta` (o notaKSta do v4) só para a STA; ausente = o k de todos, a conta de hoje
export function multiplicadoresV3(notas: AtributosArcade, k: number, kSta: number = k): AtributosArcade {
  const mult = (nota: number, kk: number): number => 1 + (nota - 5) * kk;
  return { atk: mult(notas.atk, k), def: mult(notas.def, k), sta: mult(notas.sta, kSta) };
}
