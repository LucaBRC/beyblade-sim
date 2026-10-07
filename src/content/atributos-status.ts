// claude---(arcade-status)
// ATK, DEF, STA, SPD e o fator da perda passiva de um bey com o Atributos v3 (o sim está em src/regras/arcade-status.ts).
// claude---(opcoes-j) o toggle `arcade.status.modelo` saiu, e com ele o modelo 1, o ATK sem a ponta do modelo 2 e o SPD pela ponta: o v3 deixa o
// SPD neutro (1). O fator passivo faz a vida valer exatamente STA × a vida de referência: pas = (vida/vidaRef)/STA.
import type { AtributosCorpo } from '../regras/arcade.ts';
import { compilarBey } from './compilar-bey.ts';
import type { Dados } from './carregar.ts';
import { atributosDoBey, brutos, type ParamsAtributos } from './atributos-arcade.ts';
import { mesclarAjuste, type AjusteAtributos } from './ajuste-atributos.ts';
import { multiplicadoresV3 } from './atributos-v3.ts'; // claude---(atributos-v3)

/** Os atributos efetivos (com o ajuste do dono, em nota) do bey com o v3, com `spd` (neutro) e `pas`. */
/** claude---(atributos-v4) `kSta`: o notaKSta do v4 (T5), só para a STA; ausente = o notaK */
export function atributosDoModelo(
  dados: Dados, id: string, k: ParamsAtributos, modo?: string, ajuste?: AjusteAtributos, kSta?: number,
): AtributosCorpo {
  const bey = dados.beys.get(id);
  if (!bey) return { atk: 1, def: 1, sta: 1, spd: 1, pas: 1 };
  const spec = compilarBey(id, dados, modo), medido = atributosDoBey(spec, bey.tipo, k);
  // claude---(atributos-v3) preserva ATK, converte só depois do ajuste em nota; SPD neutro
  const ef = multiplicadoresV3(mesclarAjuste(medido, ajuste?.[id], k), k.notaK, kSta ?? k.notaK); // claude---(atributos-v4) T5
  return { ...ef, spd: 1, pas: brutos(spec).vida / vidaRef(k) / ef.sta };
}

/** claude---(g2-ancora) revisão total G2: a vida de referência da perda passiva. Com o STA relativo (arcade.atributos.staRelativa), a
 * mediana da vida do elenco de HOJE (a calibração das pontas levou a vida de ~33 s para ~121 s, e a âncora congelada fazia pas ir a
 * 1,4–6,8: a ponta saturava e o ar ficava 0,85–4,1× a física); desligado, a âncora congelada de data/arcade.ts, como antes. */
const vidaRef = (k: ParamsAtributos): number => k.vidaElenco?.mediana ?? k.ancora.sta.mediana;
