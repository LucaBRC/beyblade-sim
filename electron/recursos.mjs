// claude---(electron)
import { carregarDadosNode } from '../src/tools/node/carregar-dados.ts';
import { SONS_JOGO, SONS_PROCEDURAL } from '../pipeline/sfx-lista.ts';
import politica from './politica.cjs';

export async function conferir(pasta) {
  const dados = await carregarDadosNode();
  if (dados.erros.length) throw new Error(`Dados inválidos: ${dados.erros.join('; ')}`);
  const resultado = politica.conferirRecursos(pasta, [...dados.beys.keys()], [...SONS_JOGO, ...SONS_PROCEDURAL]);
  console.log(`Recursos em ${pasta}: ${resultado.modelos} modelos GLB e ${resultado.sons} sons WAV verificados.`);
  return resultado;
}
