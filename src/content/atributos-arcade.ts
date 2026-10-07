// claude---(atributos-tipo)
// ATK, DEF e STA de um bey para o modo Arcade: função pura do BeySpec compilado (as peças) e do tipo oficial ("opção A" do
// plano de gameplay v2, §5: base pelo tipo + variação das peças). Os números moram em data/arcade.ts (grupo `atributos`).
// claude---(opcoes-j) a fórmula por tipo (toggle `arcade.atributos.formulaTipo`) saiu: o v3 (as notas) a substituiu.
// FÓRMULA DO MODELO 0 (sem o v3): cada bruto em linha reta da âncora base (→ piso) à topo (→ teto), + empurrão no atributo do tipo, preso em [piso, teto].
// Brutos (um por atributo; os índices por ensaio físico ficam para depois):
//   ATK = agressão da ponta + pesoSmash·irregularidade da roda
//     agressão = μ da ponta × raio de contato em mm (ponta plana ou de borracha anda e investe; bola e afiada ×pesoRedonda)
//     irregularidade = (raio máximo − raio médio)/raio médio na faixa mais larga do contorno (dentes que batem)
//   DEF = massa/40 g × (1 + pesoBorracha·fração de borracha do contorno) ± pesoForma: + na ponta de bola (larga, firme no
//     centro), − na afiada (apoio de ~0,75 mm: o bey de stamina bambeia e cede quando apanha; o dono: o Libra "tem pouca defesa")
//   STA = vida em s = ω_ref/perda passiva(ω_ref), com ω_ref = 500 rad/s e perda = (torque da ponta + c·ω^1,5)/I3
//     (torque da ponta = μ·m·g·raioGiro)
// mediana e escala de cada bruto: congeladas do catálogo de 46 beys (atributos-ancoras.ts; script `npm run arcade:ancoras`).
import type { BeySpec } from '../sim/bey-spec.ts';
import type { AtributosArcade } from '../regras/arcade.ts';
import type { TipoBey } from './tipos.ts';
import type { Dados } from './carregar.ts';
import { resolver } from './carregar.ts';
import { CAMPOS_ATRIBUTOS } from './arcade.ts';
import { notasV3 } from './atributos-v3.ts'; // claude---(atributos-v3)
import { ancoraDe } from './atributos-ancoras.ts'; // claude---(sta-relativa)
import { compilarBey } from './compilar-bey.ts'; // claude---(sta-relativa)

/** m/s², a GRAVIDADE do sim (mundo.ts; o content não importa o mundo) */
const G = 9.81;
/** rad/s: o giro em que a vida (STA bruto) é medida, ~o do lançamento */
export const OMEGA_REF_STA = 500;

/** mediana e escala de um bruto (data/arcade.ts, congeladas) */
export interface AncoraBruto { readonly mediana: number; readonly escala: number }

export interface ParamsAtributos {
  readonly modelo: boolean; readonly notaK: number; // claude---(atributos-v3)
  /** a faixa do atributo (barras e preso); com o v3, 0 a 10 (notas) */
  readonly piso: number; readonly teto: number; readonly empurraoTipo: number;
  /** faixa do valor efetivo depois do ajuste do dono (ajuste-atributos.ts) */
  readonly limiteMin: number; readonly limiteMax: number;
  readonly atkBase: number; readonly atkTopo: number; readonly defBase: number; readonly defTopo: number;
  readonly staBase: number; readonly staTopo: number;
  readonly pesoSmash: number; readonly pesoRedonda: number; readonly pesoForma: number; readonly pesoBorracha: number;
  readonly ancora: Readonly<Record<keyof AtributosArcade, AncoraBruto>>;
  /** claude---(sta-relativa) toggle `staRelativa`: a mediana e a escala da vida do elenco de HOJE (os beys de data/, com o
   *  tuning de agora); null = desligado (a vida em s, absoluta). Ligado, o STA bruto é a vida em unidades robustas do elenco
   *  levadas à âncora congelada (medianaSta + escalaSta·z): a ordem entre os beys fica e a escala não depende do ar nem do
   *  raioGiro calibrados (a calibração das pontas, ar 4,5 → 1, levava todo o elenco ao teto) */
  readonly vidaElenco: AncoraBruto | null;
}

// claude---(sta-relativa) a âncora da vida do elenco, uma vez por Dados (compilar 46 beys custa; o painel recompila com Dados novo)
const cacheVida = new WeakMap<Dados, AncoraBruto>();
function vidaDoElenco(dados: Dados): AncoraBruto {
  let a = cacheVida.get(dados);
  if (!a) {
    a = ancoraDe([...dados.beys.keys()].sort().map((id) => brutos(compilarBey(id, dados)).vida));
    cacheVida.set(dados, a);
  }
  return a;
}

const CHAVES = CAMPOS_ATRIBUTOS;

/** Os parâmetros de data/arcade.ts (`arcade.atributos.<campo>`); sem o grupo, null (o modo Arcade fica com atributos 1). */
export function compilarParamsAtributos(dados: Dados): ParamsAtributos | null {
  const a = dados.arcade?.atributos;
  if (!a) return null;
  const v = Object.fromEntries(CHAVES.map((k) => [k, resolver(a[k], `arcade.atributos.${k}`, dados.tuning)])) as Record<(typeof CHAVES)[number], number>;
  return {
    modelo: v.modelo >= 0.5, notaK: v.notaK, // claude---(atributos-v3)
    piso: v.pisoAtributo, teto: v.tetoAtributo, empurraoTipo: v.empurraoTipo, // claude---(opcoes-j)
    limiteMin: v.limiteMin, limiteMax: v.limiteMax, atkBase: v.atkBase, atkTopo: v.atkTopo, defBase: v.defBase, defTopo: v.defTopo,
    staBase: v.staBase, staTopo: v.staTopo, pesoSmash: v.pesoSmash, pesoRedonda: v.pesoRedonda, pesoForma: v.pesoForma, pesoBorracha: v.pesoBorracha,
    ancora: {
      atk: { mediana: v.medianaAtk, escala: v.escalaAtk }, def: { mediana: v.medianaDef, escala: v.escalaDef },
      sta: { mediana: v.medianaSta, escala: v.escalaSta }
    },
    // claude---(sta-relativa) claude---(fonte-unica) A6: no modelo 0 a vida é SEMPRE relativa ao elenco de hoje (a âncora congelada, de 33 s, ficou
    // fora do elenco com o ar 1: os 46 beys passavam do teto e o STA dava 1,600 para todos). O toggle `staRelativa` só decide no modelo 1 (v3, o
    // padrão: lá a vida só entra no `pas`, e ligar mudaria o jogo).
    vidaElenco: v.staRelativa >= 0.5 || v.modelo < 0.5 ? vidaDoElenco(dados) : null,
    ...(v.modelo >= 0.5 ? { piso: 0, teto: 10, limiteMin: 0, limiteMax: 10 } : {}), // claude---(atributos-v3) UI e ajuste em notas
  };
}

/** Os brutos de um bey (para a tabela do elenco e os testes). */
export interface Brutos {
  readonly agressao: number; readonly irregularidade: number; readonly borracha: number; readonly massa40: number; readonly vida: number;
  readonly redonda: boolean; readonly bola: boolean; readonly afiada: boolean
}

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
  const torque = p.atrito * N * p.raioGiro; // claude---(tirar-ponta-solta) sem eixo interno
  const perda = (torque + spec.ar.c * OMEGA_REF_STA * Math.sqrt(OMEGA_REF_STA)) / spec.I3;
  return {
    agressao, irregularidade, borracha, massa40: spec.massa / 0.04, vida: OMEGA_REF_STA / perda, redonda, bola: p.forma === 'bola', afiada: p.forma === 'afiada'
  };
}

/** Os três brutos que entram na fórmula (ATK, DEF, STA), com os pesos de `k`. */
export function brutosAtributos(spec: BeySpec, k: ParamsAtributos): AtributosArcade {
  const b = brutos(spec);
  return {
    atk: b.agressao * (b.redonda ? k.pesoRedonda : 1) + k.pesoSmash * b.irregularidade,
    def: b.massa40 * (1 + k.pesoBorracha * b.borracha) + (b.bola ? k.pesoForma : b.afiada ? -k.pesoForma : 0),
    // claude---(sta-relativa) com o toggle, a vida em unidades do elenco (z robusto) na escala da âncora congelada
    sta: k.vidaElenco ? k.ancora.sta.mediana + (k.ancora.sta.escala * (b.vida - k.vidaElenco.mediana)) / k.vidaElenco.escala : b.vida,
  };
}

/** ATK, DEF, STA medidos (sem o ajuste do dono): as notas do v3, ou a fórmula do modelo 0. */
export function atributosDoBey(spec: BeySpec, tipo: TipoBey, k: ParamsAtributos): AtributosArcade {
  if (k.modelo) return notasV3(spec, tipo); // claude---(atributos-v3)
  const r = brutosAtributos(spec, k);
  const prender = (x: number): number => Math.min(k.teto, Math.max(k.piso, x));
  const escala = (x: number, base: number, topo: number): number => k.piso + ((k.teto - k.piso) * (x - base)) / (topo - base);
  const e = k.empurraoTipo, terco = e / 3;
  const push = {
    atk: tipo === 'ataque' ? e : tipo === 'equilibrio' ? terco : 0, def: tipo === 'defesa' ? e : tipo === 'equilibrio' ? terco : 0,
    sta: tipo === 'stamina' ? e : tipo === 'equilibrio' ? terco : 0
  };
  return {
    atk: prender(escala(r.atk, k.atkBase, k.atkTopo) + push.atk), def: prender(escala(r.def, k.defBase, k.defTopo) + push.def),
    sta: prender(escala(r.sta, k.staBase, k.staTopo) + push.sta)
  };
}
