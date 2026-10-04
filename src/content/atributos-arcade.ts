// claude---(arcade-regras)
// ATK, DEF e STA de um bey para o modo Arcade: função pura do BeySpec compilado (as peças) e do tipo oficial. Os números
// (âncoras, pesos, faixa, empurrão do tipo) moram em data/arcade.ts (grupo `atributos`, fonte `design`) com a justificativa.
// Fórmula (cada bruto numa escala própria; a âncora base → piso e a topo → teto, em linha reta):
//   ATK bruto = agressão da ponta + pesoSmash·irregularidade da roda
//     agressão = μ da ponta × raio de contato em mm (ponta plana ou de borracha anda e investe; bola e afiada ×pesoRedonda)
//     irregularidade = (raio máximo − raio médio)/raio médio na faixa mais larga do contorno (dentes que batem)
//   DEF bruto = massa/40 g × (1 + pesoBorracha·fração de borracha do contorno) ± pesoForma: + na ponta de bola (larga, firme no
//     centro), − na afiada (apoio de ~0,75 mm: o bey de stamina bambeia e cede quando apanha; o dono: o Libra "tem pouca defesa")
//   STA bruto = vida em s = ω_ref/perda passiva(ω_ref), com ω_ref = 500 rad/s e perda = (torque da ponta + c·ω^1,5)/I3
//     (torque da ponta = μ·m·g·raioGiro; na ponta solta, o menor entre o do chão e o do eixo interno: o mesmo do sim)
//   Depois: + empurrão no atributo do tipo oficial (equilíbrio: um terço em cada) e o resultado preso em [piso, teto].
import type { BeySpec } from '../sim/bey-spec.ts';
import type { AtributosArcade } from '../sim/arcade.ts';
import type { TipoBey } from './tipos.ts';
import type { Dados } from './carregar.ts';
import { resolver } from './carregar.ts';
import { CAMPOS_ATRIBUTOS } from './arcade.ts';

/** m/s², a GRAVIDADE do sim (mundo.ts; o content não importa o mundo) */
const G = 9.81;
/** rad/s: o giro em que a vida (STA bruto) é medida, ~o do lançamento */
export const OMEGA_REF_STA = 500;

export interface ParamsAtributos {
  readonly piso: number; readonly teto: number; readonly empurraoTipo: number;
  /** faixa do valor efetivo depois do ajuste do dono (ajuste-atributos.ts) */
  readonly limiteMin: number; readonly limiteMax: number;
  readonly atkBase: number; readonly atkTopo: number; readonly defBase: number; readonly defTopo: number;
  readonly staBase: number; readonly staTopo: number;
  readonly pesoSmash: number; readonly pesoRedonda: number; readonly pesoForma: number; readonly pesoBorracha: number;
}

const CHAVES = CAMPOS_ATRIBUTOS;

/** Os parâmetros de data/arcade.ts (`arcade.atributos.<campo>`); sem o grupo, null (o modo Arcade fica com atributos 1). */
export function compilarParamsAtributos(dados: Dados): ParamsAtributos | null {
  const a = dados.arcade?.atributos;
  if (!a) return null;
  const v = Object.fromEntries(CHAVES.map((k) => [k, resolver(a[k], `arcade.atributos.${k}`, dados.tuning)])) as Record<(typeof CHAVES)[number], number>;
  const { pisoAtributo: piso, tetoAtributo: teto, ...resto } = v;
  return { piso, teto, ...resto };
}

/** Os brutos de um bey (para a tabela do elenco e os testes). */
export interface Brutos { readonly agressao: number; readonly irregularidade: number; readonly borracha: number; readonly massa40: number; readonly vida: number; readonly redonda: boolean; readonly bola: boolean; readonly afiada: boolean }

export function brutos(spec: BeySpec): Brutos {
  const p = spec.ponta, redonda = p.forma === 'bola' || p.forma === 'afiada';
  const agressao = p.atrito * p.raio * 1000;
  let larga = spec.contorno[0]!, alturaTotal = 0, alturaBorracha = 0;
  for (const f of spec.contorno) {
    if (Math.max(...f.raios) > Math.max(...larga.raios)) larga = f;
    const h = (f.y1 - f.y0) / f.materiais.length;
    for (const m of f.materiais) { alturaTotal += h; if (m === 'borracha') alturaBorracha += h; }
  }
  const media = larga.raios.reduce((s, r) => s + r, 0) / larga.raios.length;
  const irregularidade = (Math.max(...larga.raios) - media) / media;
  const borracha = alturaTotal > 0 ? alturaBorracha / alturaTotal : 0;
  const N = spec.massa * G;
  const torque = p.solta ? Math.min(p.atrito * N * p.raioGiro, p.atritoInterno * N * p.raioInterno) : p.atrito * N * p.raioGiro;
  const perda = (torque + spec.ar.c * OMEGA_REF_STA * Math.sqrt(OMEGA_REF_STA)) / spec.I3;
  return { agressao, irregularidade, borracha, massa40: spec.massa / 0.04, vida: OMEGA_REF_STA / perda, redonda, bola: p.forma === 'bola', afiada: p.forma === 'afiada' };
}

/** ATK, DEF, STA medidos (sem o ajuste do dono). */
export function atributosDoBey(spec: BeySpec, tipo: TipoBey, k: ParamsAtributos): AtributosArcade {
  const b = brutos(spec);
  const atk = b.agressao * (b.redonda ? k.pesoRedonda : 1) + k.pesoSmash * b.irregularidade;
  const def = b.massa40 * (1 + k.pesoBorracha * b.borracha) + (b.bola ? k.pesoForma : b.afiada ? -k.pesoForma : 0);
  const escala = (x: number, base: number, topo: number): number => k.piso + ((k.teto - k.piso) * (x - base)) / (topo - base);
  const e = k.empurraoTipo, terco = e / 3;
  const push = { atk: tipo === 'ataque' ? e : tipo === 'equilibrio' ? terco : 0, def: tipo === 'defesa' ? e : tipo === 'equilibrio' ? terco : 0, sta: tipo === 'stamina' ? e : tipo === 'equilibrio' ? terco : 0 };
  const prender = (x: number): number => Math.min(k.teto, Math.max(k.piso, x));
  return {
    atk: prender(escala(atk, k.atkBase, k.atkTopo) + push.atk),
    def: prender(escala(def, k.defBase, k.defTopo) + push.def),
    sta: prender(escala(b.vida, k.staBase, k.staTopo) + push.sta),
  };
}
