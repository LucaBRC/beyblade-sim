// claude---(arcade-status)
// ATK, DEF, STA, SPD e o fator da perda passiva de um bey para os protótipos dos status (toggle `arcade.status.modelo`, 1 ou 2;
// o sim está em src/regras/arcade-status.ts, o documento em docs/agentes/nuvem/arcade-status-resultado.md). Sem o toggle, nada daqui roda.
// SPD (0,6–1,6) vem SÓ da ponta: o braço de contato e = raio do apoio (plana, borracha) ou raio·sen 10° (bola, afiada; 10° é a
// inclinação do lançamento). Medida (46 beys sozinhos no BB-10, velocidade média de 1 a 6 s, 2 sementes): correlação e × v = 0,95
// (afiada 0,04–0,11 m/s; bola 0,4–0,8 só com raio ≥ 8 mm; plana e borracha 0,45–1,2). Reta de e = 0 (0,6) a e = 2,9 mm (1,6).
// Modelo 1: ATK, DEF e STA como hoje; o fator passivo é só o ajuste do dono (1/ajuste de STA): a STA medida JÁ É a vida física,
//   dividir a perda por ela de novo a elevava ao quadrado.
// Modelo 2: ATK sem o termo da ponta (que passou para o SPD): só os dentes da roda; o fator passivo faz a vida valer exatamente
//   STA × a vida mediana: pas = (vida/vidaRef)/STA.
import { sen } from '../core/trig/index.ts';
import type { AtributosCorpo } from '../regras/arcade.ts';
import type { BeySpec } from '../sim/bey-spec.ts';
import { compilarBey } from './compilar-bey.ts';
import type { Dados } from './carregar.ts';
import { atributosDoBey, brutos, type ParamsAtributos } from './atributos-arcade.ts';
import { mesclarAjuste, type AjusteAtributos } from './ajuste-atributos.ts';
import { multiplicadoresV3 } from './atributos-v3.ts'; // claude---(atributos-v3)

/** mm: o braço de contato da ponta (a medida correlaciona 0,95 com a velocidade solta) */
export function bracoDeContato(spec: BeySpec): number {
  const p = spec.ponta;
  return 1000 * (p.forma === 'bola' || p.forma === 'afiada' ? p.raio * sen((10 * Math.PI) / 180) : p.raio);
}

/** mm: o braço que dá o teto do SPD (a plana de 2,9 mm do Mercury Anubis, a mais veloz do elenco) */
const BRACO_TOPO = 2.9;
/** a irregularidade da roda (dentes) que vira o piso e o teto do ATK do modelo 2: o mínimo e o percentil 90 do catálogo (0,010 e 0,078) */
const IRREGULAR_BASE = 0.01, IRREGULAR_TOPO = 0.078;

export const spdDoBey = (spec: BeySpec, k: ParamsAtributos): number => Math.min(
  k.teto, Math.max(k.piso, k.piso + ((k.teto - k.piso) * bracoDeContato(spec)) / BRACO_TOPO)
);

/** ATK do modelo 2: só os dentes da roda, na mesma reta do piso ao teto, + o empurrão do tipo (como em atributosDoBey) */
function atkSemPonta(spec: BeySpec, tipo: string, k: ParamsAtributos): number {
  const e = k.empurraoTipo, push = tipo === 'ataque' ? e : tipo === 'equilibrio' ? e / 3 : 0;
  const x = k.piso + ((k.teto - k.piso) * (brutos(spec).irregularidade - IRREGULAR_BASE)) / (IRREGULAR_TOPO - IRREGULAR_BASE);
  return Math.min(k.teto, Math.max(k.piso, x + push));
}

/** Os atributos efetivos (com o ajuste do dono) do bey no modelo 1 ou 2, com `spd` e `pas`. */
export function atributosDoModelo(dados: Dados, id: string, k: ParamsAtributos, modelo: number, modo?: string, ajuste?: AjusteAtributos): AtributosCorpo {
  const bey = dados.beys.get(id);
  if (!bey) return { atk: 1, def: 1, sta: 1, spd: 1, pas: 1 };
  const spec = compilarBey(id, dados, modo), medido = atributosDoBey(spec, bey.tipo, k);
  if (k.modelo) { // claude---(atributos-v3) preserva ATK, converte só depois do ajuste em nota; SPD neutro
    const ef = multiplicadoresV3(mesclarAjuste(medido, ajuste?.[id], k), k.notaK);
    return { ...ef, spd: 1, pas: brutos(spec).vida / vidaRef(k) / ef.sta };
  }
  const base = modelo === 2 ? { ...medido, atk: atkSemPonta(spec, bey.tipo, k) } : medido;
  const ef = mesclarAjuste(base, ajuste?.[id], k);
  const pas = modelo === 2 ? brutos(spec).vida / vidaRef(k) / ef.sta : medido.sta / ef.sta;
  // claude---(balanceamento-diag) chave só de diagnóstico (não declarada em data/tuning): 1 = SPD neutro (λ = 0 da marcha)
  return { ...ef, spd: dados.tuning['arcade.status.semSpd'] === 1 ? 1 : spdDoBey(spec, k), pas };
}

/** claude---(g2-ancora) revisão total G2: a vida de referência da perda passiva. Com o STA relativo (arcade.atributos.staRelativa), a
 * mediana da vida do elenco de HOJE (a calibração das pontas levou a vida de ~33 s para ~121 s, e a âncora congelada fazia pas ir a
 * 1,4–6,8: a ponta saturava e o ar ficava 0,85–4,1× a física); desligado, a âncora congelada de data/arcade.ts, como antes. */
const vidaRef = (k: ParamsAtributos): number => k.vidaElenco?.mediana ?? k.ancora.sta.mediana;
