// claude---(a1-colunas)
// Valor efetivo de cada chave que as compilações resolvem (saiu de parametros.ts pelo limite de 200 linhas).
import { comCacheDeMapas } from '../core/assento.ts'; // claude---(desempenho-boot)
import { observarResolucoes } from './carregar.ts';
import type { Dados } from './carregar.ts';
import { compilarArena } from './compilar-arena.ts';
import { compilarMesa } from './compilar-mesa.ts'; // claude---(pos-rodada)
import { comGradesEmEscopo } from './compilar-estadio.ts'; // claude---(desempenho-boot)
import { compilarBey } from './compilar-bey.ts';
import { compilarLancador, compilarForca } from './compilar-lancador.ts'; // claude---(lancamento-forca) compilarForca
// claude---(leva-lancador-cenario) claude---(leva-efeitos-sons) ds3Ligado claude---(batalha-serie-relogio) partidaLigada claude---(arcade-choque)
// claude---(arcade-regras) claude---(oficina-tela) oficinaLigada
import { compilarArcade, compilarParamsAtributos, ds3Ligado, oficinaLigada, partidaLigada } from './compilar-arcade.ts';
import { comparacao3dLigada, paletaDoLayoutC, variacoesAgrupadas } from './selecao-ligada.ts'; // claude---(selecao-c-padrao)
import { cenarioEscolhido, lancador3dLigado } from './visual-ligado.ts';
import { cameraOrbitalLigada, efeitoEscolhido } from './efeito-ligado.ts'; // claude---(ux-efeitos)
import { bancoSomEscolhido } from './banco-som.ts'; // claude---(sfx-bonitos)
import { compilarControles } from './compilar-controles.ts'; // claude---(controles-manuais)
import { compilarMateriais } from './compilar-materiais.ts';
import { compilarEstadioLab } from './compilar-lab.ts'; // claude---(arena-lab)
import { modosParaCompilar } from './modos-bey.ts'; // claude---(sistema-4d)

/** Valor efetivo de cada chave que as compilações resolvem (todos os beys, estádios, materiais e o lançador). */
// claude---(desempenho-boot) com os caches de geometria e de grade valendo só durante esta chamada (compilar-estadio.ts, core/assento.ts)
export function efetivosDasCompilacoes(dados: Dados): Map<string, number> {
  return comCacheDeMapas(() => comGradesEmEscopo(dados, () => efetivosSemCache(dados)));
}

function efetivosSemCache(dados: Dados): Map<string, number> {
  const vistos = new Map<string, number>();
  observarResolucoes((chave, v) => vistos.set(chave, v));
  try {
    for (const [id, b] of dados.beys) for (const modo of modosParaCompilar(b)) compilarBey(id, dados, modo); // claude---(sistema-4d) cada modo
    for (const id of dados.estadios.keys()) { compilarArena(id, dados); compilarMesa(id, dados); } // claude---(pos-rodada)
    for (const e of dados.laboratorios.values()) compilarEstadioLab(e, dados.tuning); // claude---(arena-lab)
    if (dados.fisica) compilarMateriais(dados);
    // claude---(f2b-ligar) o contato macio vem desligado (contatoMacio.ligado = false): as chaves dele contam como usadas
    // pela compilação com ele ligado, a que o resolve quando o botão vira
    const cm = dados.fisica?.contatoMacio;
    if (dados.fisica && cm && !cm.ligado) compilarMateriais({ ...dados, fisica: { ...dados.fisica, contatoMacio: { ...cm, ligado: true } } });
    if (dados.arcade) { compilarLancador(dados); compilarForca(dados); // claude---(lancamento-forca)
    // // claude---(arcade-choque) claude---(arcade-regras) claude---(oficina-tela) o toggle da Oficina
    compilarArcade(dados); compilarParamsAtributos(dados); oficinaLigada(dados); partidaLigada(dados); ds3Ligado(dados); lancador3dLigado(dados);
    cenarioEscolhido(dados); /* claude---(batalha-serie-relogio) claude---(leva-efeitos-sons) claude---(leva-lancador-cenario) */
    efeitoEscolhido(dados); cameraOrbitalLigada(dados); // claude---(ux-efeitos)
    bancoSomEscolhido(dados); // claude---(sfx-bonitos)
    paletaDoLayoutC(dados); comparacao3dLigada(dados); variacoesAgrupadas(dados); // claude---(selecao-c-padrao) (comparacao-3d) (variacoes-grade)
    } compilarControles(dados);
  } finally { observarResolucoes(null); }
  return vistos;
}
