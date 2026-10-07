// claude---(electron)
import { carregarDadosNode } from '../src/tools/node/carregar-dados.ts';
// claude---(sfx-gemini) os sons obrigatórios saem do mapa que o jogo toca hoje, não da lista antiga (sy_*)
import { SFX_CHOQUE, SFX_BORRACHA, SEQUENCIA_CONTAGEM } from '../src/tools/visao/sfx/config.ts';
// claude---(pacote-no-portao) exportada: o teste do pacote (tests/pipeline/pacote-recursos.ts) confere os mesmos nomes
export const SONS_OBRIGATORIOS = [...Object.values(SFX_CHOQUE).flat(), ...Object.values(SFX_BORRACHA).flat(),
  SEQUENCIA_CONTAGEM.preLancamento, SEQUENCIA_CONTAGEM.lancamento, 'lancamento', 'ringout', 'parou'];
import politica from './politica.cjs';
// claude---(modos-malhas) o glb de cada modo com malha própria (TEM_MALHA) também é obrigatório: sem ele o exe mostrava o modo com o de fábrica
import { glbsDosModos } from '../src/tools/visao/modelo-do-modo.ts';

export async function conferir(pasta) {
  const dados = await carregarDadosNode();
  if (dados.erros.length) throw new Error(`Dados inválidos: ${dados.erros.join('; ')}`);
  const modos = glbsDosModos(dados);
  const resultado = politica.conferirRecursos(pasta, [...dados.beys.keys(), ...modos], SONS_OBRIGATORIOS);
  console.log(`Recursos em ${pasta}: ${resultado.modelos} modelos GLB (${modos.length} de modo) e ${resultado.sons} sons WAV verificados.`);
  return resultado;
}
