// claude---(a1-colunas)
// Os números das regras arcade que entram no hash do replay (saiu de arcade.ts pelo limite de 200 linhas).
import type { RegrasArcade } from './arcade.ts';
import { perdaPassiva } from './arcade-perda.ts';
import { COICE_REARME, COICE_VMIN } from './arcade-coice.ts'; // claude---(coice-base)

/** Os números das regras que entram no hash; vazio sem regras (os hashes da física pura não mudam). */
export const numerosArcade = (r: RegrasArcade): number[] => { // claude---(arcade-feel) firmeza, tracaoPonta
  // claude---(arcade-regras)
  const n = [r.forcaChoque, r.giroPonta, r.giroPancada, r.firmeza, r.tracaoPonta, r.hp, r.danoEscala, r.danoTeto, r.danoRampa, r.atracao];
  // claude---(coice-v3) claude---(atributos-v3) claude---(balanceamento-v3) claude---(triangulo-tipos)
  if (
    n.every(
      (x) => x === null
    ) && r.corpos === null && r.amortecimento === null && r.imaCentro === null && !r.soPrimeiroChoque && !r.conservarEnergia && !r.tetoDevolucao
      && !r.statusModelo && !r.giroParede && !r.handicapMassa && !r.atributosV3 && !r.equilibrio && !r.triangulo && !r.coiceAtributos && !r.buscaPorCorpo
      && (r.coiceBase ?? 1) <= 1 // claude---(coice-base)
  ) return [];
  const base = [...n.map((x) => x ?? -1), ...(r.corpos ?? []).flatMap((a) => [a.atk, a.def, a.sta])]; // claude---(arcade-regras) atributos por corpo
  // claude---(firmeza-eixo) o amortecimento só entra quando ligado (marcado com −2 antes do valor): os hashes de antes não mudam
  const comAmort = r.amortecimento === null ? base : [...base, -2, r.amortecimento];
  // claude---(cambaleio-folga) a folga só entra quando ligada (marcada com −3): com 0 ou null o hash é o de antes
  const comFolga = !r.senFolga ? comAmort : [...comAmort, -3, r.senFolga];
  const ima = r.imaCentro; // claude---(ima-centro) idem, marcado com −4 e os 3 números
  const comIma = ima === null ? comFolga : [...comFolga, -4, ima.aceleracao, ima.inicio, ima.vReferencia];
  // claude---(teto-primeiro-choque) marcado com −6; o estado (pares que já tiveram o 1º choque) entra com −7 em numerosEstadoArcade
  const comPrimeiro = r.soPrimeiroChoque ? [...comIma, -6, 1] : comIma;
  // claude---(ganho-giro) marcado com −8 (o −5 já marca o teto da Investida no estado dos golpes); desligado, o hash é o de antes
  const comConservar = r.conservarEnergia ? [...comPrimeiro, -8, 1] : comPrimeiro;
  const comParede = r.giroParede ? [...comConservar, -10, 1] : comConservar; // claude---(perda-de-giro) marcado com −10; desligado, o hash é o de antes
  // claude---(arcade-status) marcado com −9: o modelo e, por corpo, o SPD e o fator passivo EFETIVO (perdaPassiva: pas ausente e pas = 1
  // dão perdas diferentes, então hashes diferentes); modelo 0 ou ausente, o hash é o de antes
  const comStatus = r.statusModelo ? [...comParede, -9, r.statusModelo, ...(r.corpos ?? []).flatMap((a, i) => [a.spd ?? 1, perdaPassiva(r, i)])] : comParede;
  const comMassa = r.handicapMassa ? [...comStatus, -11, r.handicapMassa] : comStatus; // claude---(atributos-v3)
  const comV3 = r.atributosV3 ? [...comMassa, -12, 1, ...(r.corpos ?? []).map((_, i) => perdaPassiva(r, i))] : comMassa; // claude---(atributos-v3)
  // claude---(balanceamento-v3) marcado com −13; desligado, o hash é o de antes
  const comEq = r.equilibrio ? [...comV3, -13, r.equilibrio.recuo, r.equilibrio.inclinacao, r.equilibrio.elastico, r.equilibrio.tetoElastico] : comV3;
  // claude---(triangulo-tipos) marcado com −14; desligado, o hash é o de antes
  const comTri = r.triangulo?.ganho ? [...comEq, -14, r.triangulo.ganho, r.triangulo.vRef] : comEq;
  const t = r.triangulo; // claude---(triangulo-tipos-2) marcado com −15, só com pressão ou desgaste; o estado da pressão vai em numerosEstadoArcade
  const comPressao = t?.pressao || t?.desgaste ? [...comTri, -15, t.vRef, t.pressao ?? 0, t.janela ?? 0, t.desgaste ?? 0] : comTri;
  // claude---(coice-v3) marcado com −16, só com k > 0; desligado, o hash é o de antes
  const comCoice = r.coiceAtributos ? [...comPressao, -16, r.coiceAtributos] : comPressao;
  // claude---(busca-familia) marcado com −17; ausente, o hash é o de antes
  const comBusca = r.buscaPorCorpo ? [...comCoice, -17, ...r.buscaPorCorpo] : comCoice;
  const comTeto = r.tetoDevolucao ? [...comBusca, -18, 1] : comBusca; // claude---(teto-devolucao) marcado com −18; desligado, o hash é o de antes
  // claude---(coice-base) marcado com −21 (g, rearme, vmin), só com g > 1; desligado, o hash é o de antes (o estado dos pares é o −22, em arcade-golpes.ts)
  return (r.coiceBase ?? 1) > 1 ? [...comTeto, -21, r.coiceBase as number, r.coiceRearme ?? COICE_REARME, r.coiceVmin ?? COICE_VMIN] : comTeto;
};
