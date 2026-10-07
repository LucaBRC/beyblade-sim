// claude---(j-dom)
// A ligação de produção da J antiga com o canal da batalha, sem DOM: o que o main.ts fazia solto (enviar, mandar, o Salvar com a checagem de conexão e a espera
// de 8 s, o que chega pelo canal, o pedido de estado ao abrir e os 1200 ms sem batalha), extraído sem mudar o comportamento. O main.ts e o teste
// (tests/tools/j-dom-costura.test.ts) chamam esta mesma função; só o que mexe em tela (cartões, preset, texto da conexão) continua no main, por callback.
import * as P from './protocolo.ts';
import type { Mensagem } from './protocolo.ts';
import type { EstadoJanela } from './estado-janela.ts';

export type MensagemEstado = Extract<Mensagem, { tipo: 'estado' }>;
/** O pedaço do BroadcastChannel que a janela usa (o teste passa um de mentira). */
export interface CanalJanela {
  postMessage(m: unknown): void;
  onmessage: ((e: { data: unknown }) => void) | null;
}
/** O relógio da janela (no main, o do navegador; no teste, um que o teste avança). */
export interface RelogioJanela {
  agendar(acao: () => void, ms: number): unknown;
  cancelar(id: unknown): void;
}
export const ESPERA_SALVAR_MS = 8000;
export const ESPERA_BATALHA_MS = 1200;
export const TEXTOS_LIGACAO = {
  semConexao: 'não salvou: a batalha não está conectada (abra /src/tools/visao/ no mesmo endereço e aperte J)',
  salvando: 'salvando…',
  semResposta: 'a batalha não respondeu em 8 s: confira se a janela da batalha está aberta',
  mudou: 'vale na próxima rodada: Relançar ou Repetir semente',
} as const;

export interface EntradaLigacao {
  canal: CanalJanela;
  estado: EstadoJanela;
  relogio: RelogioJanela;
  dizer(texto: string): void;
  /** redesenha as vistas do estado (no main: Em teste, sensações, ajuste fino e Avançado) */
  desenhar(): void;
  /** chegou um `estado` (a batalha está conectada), antes do `estado.receber`: replay, par e cartões */
  antesDoEstado(m: MensagemEstado): void;
  /** o mesmo, depois do `estado.receber`: preset, redesenho e o texto da conexão */
  depoisDoEstado(m: MensagemEstado): void;
  /** nenhuma batalha respondeu ao pedido de estado em 1200 ms */
  semBatalha(): void;
}

export function ligarCanalJanela(e: EntradaLigacao): {
  enviar(m: Mensagem): void; mandar(ms: Mensagem[]): void; salvar(): void; conectada(): boolean; iniciar(): void;
} {
  const { canal, estado, relogio, dizer } = e;
  let conectada = false;
  let esperaSalvar: unknown;
  const enviar = (m: Mensagem): void => canal.postMessage(m);
  const mandar = (ms: Mensagem[]): void => {
    if (ms.some((m) => m.tipo === 'mudar')) dizer(TEXTOS_LIGACAO.mudou);
    for (const m of ms) enviar(m);
    e.desenhar();
  };
  // claude---(janela-arcade) sem batalha conectada não manda; sem resposta em 8 s, diz em vez de ficar em "salvando…"
  const salvar = (): void => {
    if (!conectada) return dizer(TEXTOS_LIGACAO.semConexao);
    dizer(TEXTOS_LIGACAO.salvando);
    enviar(P.salvar());
    relogio.cancelar(esperaSalvar);
    esperaSalvar = relogio.agendar(() => dizer(TEXTOS_LIGACAO.semResposta /* claude---(salvar-j) vale no app e no dev */), ESPERA_SALVAR_MS);
  };
  canal.onmessage = (ev) => {
    const m = P.lerMensagem(ev.data);
    if (!m) return;
    if (m.tipo === 'salvou') { relogio.cancelar(esperaSalvar); return dizer(m.texto); } // claude---(janela-arcade)
    if (m.tipo !== 'estado') return;
    conectada = true;
    e.antesDoEstado(m);
    estado.receber(m); // claude---(painel-b)
    e.depoisDoEstado(m);
  };
  /** Ao abrir: pede o estado; sem resposta em 1200 ms, a batalha não está aberta. */
  const iniciar = (): void => {
    enviar(P.pedirEstado());
    relogio.agendar(() => { if (!conectada) e.semBatalha(); }, ESPERA_BATALHA_MS);
  };
  return { enviar, mandar, salvar, conectada: () => conectada, iniciar };
}
