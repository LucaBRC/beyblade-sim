// claude---(a1-colunas)
// Os números das regras arcade que entram no hash do replay (saiu de arcade.ts pelo limite de 200 linhas).
import type { RegrasArcade } from './arcade.ts';
import { perdaPassiva } from './arcade-perda.ts';
import { COICE_REARME, COICE_VMIN } from './arcade-coice.ts'; // claude---(coice-base)
import { numerosV4 } from './arcade-v4.ts'; // claude---(atributos-v4)

/** Os números das regras que entram no hash; vazio sem regras (os hashes da física pura não mudam). */
export const numerosArcade = (r: RegrasArcade): number[] => { // claude---(arcade-feel) firmeza, tracaoPonta
  // claude---(arcade-regras)
  const n = [r.forcaChoque, r.giroPonta, r.giroPancada, r.firmeza, r.tracaoPonta, r.hp, r.danoEscala, r.danoTeto, r.danoRampa, r.atracao];
  // claude---(atributos-v3) claude---(balanceamento-v3) claude---(triangulo-tipos)
  if (
    n.every(
      (x) => x === null
    ) && r.corpos === null && r.amortecimento === null && r.imaCentro === null && !r.tetoDevolucao
      && !r.giroParede && !r.atributosV3 && !r.equilibrio && !r.triangulo && !r.buscaPorCorpo // claude---(opcoes-j)
      && (r.coiceBase ?? 1) <= 1 // claude---(coice-base)
      && !r.v4 // claude---(atributos-v4)
  ) return [];
  const base = [...n.map((x) => x ?? -1), ...(r.corpos ?? []).flatMap((a) => [a.atk, a.def, a.sta])]; // claude---(arcade-regras) atributos por corpo
  // claude---(firmeza-eixo) o amortecimento só entra quando ligado (marcado com −2 antes do valor): os hashes de antes não mudam
  const comAmort = r.amortecimento === null ? base : [...base, -2, r.amortecimento];
  // claude---(opcoes-j) os marcadores −3 (folga), −6/−7 (só no 1º choque), −8 (conservar), −9 (modelo dos status), −11 (handicap de massa) e −16
  // (coice por ATK/DEF) saíram com as regras; desligadas, não entravam no hash, então o hash do padrão é o de antes. Os outros mantêm número e ordem
  const ima = r.imaCentro; // claude---(ima-centro) idem, marcado com −4 e os 3 números
  const comIma = ima === null ? comAmort : [...comAmort, -4, ima.aceleracao, ima.inicio, ima.vReferencia];
  const comParede = r.giroParede ? [...comIma, -10, 1] : comIma; // claude---(perda-de-giro) marcado com −10; desligado, o hash é o de antes
  const comV3 = r.atributosV3 ? [...comParede, -12, 1, ...(r.corpos ?? []).map((_, i) => perdaPassiva(r, i))] : comParede; // claude---(atributos-v3)
  // claude---(balanceamento-v3) marcado com −13; desligado, o hash é o de antes
  const comEq = r.equilibrio ? [...comV3, -13, r.equilibrio.recuo, r.equilibrio.inclinacao, r.equilibrio.elastico, r.equilibrio.tetoElastico] : comV3;
  // claude---(triangulo-tipos) marcado com −14; desligado, o hash é o de antes
  const comTri = r.triangulo?.ganho ? [...comEq, -14, r.triangulo.ganho, r.triangulo.vRef] : comEq;
  const t = r.triangulo; // claude---(triangulo-tipos-2) marcado com −15, só com pressão ou desgaste; o estado da pressão vai em numerosEstadoArcade
  const comPressao = t?.pressao || t?.desgaste ? [...comTri, -15, t.vRef, t.pressao ?? 0, t.janela ?? 0, t.desgaste ?? 0] : comTri;
  // claude---(busca-familia) marcado com −17; ausente, o hash é o de antes
  const comBusca = r.buscaPorCorpo ? [...comPressao, -17, ...r.buscaPorCorpo] : comPressao;
  const comTeto = r.tetoDevolucao ? [...comBusca, -18, 1] : comBusca; // claude---(teto-devolucao) marcado com −18; desligado, o hash é o de antes
  // claude---(coice-base) marcado com −21 (g, rearme, vmin), só com g > 1; desligado, o hash é o de antes (o estado dos pares é o −22, em arcade-golpes.ts)
  const comCoice = (r.coiceBase ?? 1) > 1 ? [...comTeto, -21, r.coiceBase as number, r.coiceRearme ?? COICE_REARME, r.coiceVmin ?? COICE_VMIN] : comTeto;
  return [...comCoice, ...numerosV4(r.v4)]; // claude---(atributos-v4) marcado com −23; sem v4, o hash é o de antes
};
