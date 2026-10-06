// claude---(faxina)
// O que os testes da janela J (painel-b) dividem: a batalha de mentira com o F1 de verdade e o catálogo.
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EstadoPainel } from '../../src/tools/painel/estado.ts';
import { EstadoJanela } from '../../src/tools/painel-arcade/estado-janela.ts';
import { botoesArcade } from '../../src/tools/painel-arcade/modelo.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import type { Mensagem } from '../../src/tools/painel-arcade/protocolo.ts';
import { criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { CanalArcade } from '../../src/tools/visao/canal-arcade.ts';
import type { PainelDoCanal } from '../../src/tools/visao/canal-arcade.ts';
import type { GolpesLigados } from '../../src/tools/controles/controlador.ts';

export const dados = await carregarDadosNode();
export const ids = [...dados.beys.keys()].sort();
export const catalogo = listarParametros(dados); // claude---(testes-camadas) uma vez por arquivo: cada montar() recompilava os beys (~3 s, 2×)
export const botoes = botoesArcade(catalogo);
export const doArcade = Object.fromEntries(botoes.map((s) => [s.chave, s.valorSi]));
export const padroes = { arcade: doArcade, realista: { ...doArcade, ...dados.presetsArcade.get('realista')?.tuning }, pura: doArcade };
export const porChave = (ms: readonly Mensagem[]): Record<string, number> => Object.fromEntries(
  ms.flatMap((m) => (m.tipo === 'mudar' ? [[m.chave, m.valor]] : []))
);

/** A batalha de mentira com o F1 de verdade (EstadoPainel): o que o canal grava vale para o `dados` da rodada seguinte. */
export function montar(replay = false) {
  // o painel F da batalha: todos explícitos, como o de verdade
  const painelF: { ligados: GolpesLigados } = { ligados: { investida: false, bloqueio: false, desvio: false, cpu: false } };
  const f1 = new EstadoPainel(catalogo, dados.tuning);
  const painel: PainelDoCanal = {
    mudar: (k, v) => f1.mudar(k, v), valorDe: (k) => f1.valorDe(k), alterada: (k) => f1.alterada(k),
    salvar: async (filtro = () => true) => `salvou ${[...f1.pendentes().keys()].filter(filtro).join(',')}`, digitando: () => false,
  };
  const enviadas: Mensagem[] = [];
  const canal = { postMessage: (m: unknown) => { enviadas.push(P.lerMensagem(m)!); }, onmessage: null as ((e: { data: unknown }) => void) | null };
  const c = new CanalArcade(
    { painel, ids, indices: [0, 1], lancar: () => {}, semente: () => 1, replay: () => replay, golpes: () => painelF.ligados }, dados, canal, null, catalogo
  );
  const ultimo = () => { const e = enviadas.at(-1)!; if (e.tipo !== 'estado') throw new Error('sem estado'); return e; };
  const janela = new EstadoJanela(botoes, padroes);
  /** a janela manda as mensagens ao canal e recebe o estado de volta */
  const enviar = async (ms: Mensagem[]): Promise<void> => { for (const m of ms) await c.tratar(m); await c.tratar(P.pedirEstado()); janela.receber(ultimo()); };
  /** a próxima rodada como o lancar() da batalha a monta (dados com o F1, CPU no 2P) */
  const rodada = () => novaRodada(criarContexto(f1.dados(dados)), ids[0]!, ids[1]!, 1, c.arcade(), [], undefined, [false, true], false, c.golpes());
  return { c, f1, janela, enviar, ultimo, rodada, enviadas, painelF };
}
