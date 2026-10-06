// claude---(janela-j)
// O que os testes da J nova dividem: os dados reais, o catálogo, os sliders da J e um EstadoJanela de partida (como o app.ts monta).
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EstadoJanela } from '../../src/tools/painel-arcade/estado-janela.ts';
import { botoesArcade } from '../../src/tools/painel-arcade/modelo.ts';
import type { Mensagem } from '../../src/tools/painel-arcade/protocolo.ts';
import type { CanalMinimo } from '../../src/tools/visao/canal-arcade-tipos.ts';

export const dados = await carregarDadosNode();
export const catalogo = listarParametros(dados);
export const botoes = botoesArcade(catalogo);
export const doArcade: Readonly<Record<string, number>> = Object.fromEntries(botoes.map((s) => [s.chave, s.valorSi]));
export const padroes = { arcade: doArcade, realista: { ...doArcade, ...dados.presetsArcade.get('realista')?.tuning }, pura: doArcade };
export const novoEstado = (): EstadoJanela => new EstadoJanela(botoes, padroes);
export const slider = (chave: string) => botoes.find((s) => s.chave === chave)!;

/** O estado que a batalha manda à J (canal 'beyblade-arcade'), com o que o teste quiser mudar. */
export const msgEstado = (extra: Partial<Extract<Mensagem, { tipo: 'estado' }>> = {}): Extract<Mensagem, { tipo: 'estado' }> => ({
  tipo: 'estado', vermelho: 'a', azul: 'b', semente: 1, valores: {}, alterados: [], fisicaPura: false, fisicaPuraNaRodada: false, replay: false, ...extra,
});

/** Um canal de mentira: guarda o que a J postou e deixa o teste "responder" pelo `onmessage`. */
export interface CanalFalso extends CanalMinimo { enviadas: unknown[]; responder: (m: unknown) => void }
export function canalFalso(): CanalFalso {
  const c: CanalFalso = {
    enviadas: [], onmessage: null, postMessage(m) { c.enviadas.push(m); }, responder(m) { c.onmessage?.({ data: m }); },
  };
  return c;
}
