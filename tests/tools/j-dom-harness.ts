// claude---(j-dom)
// O lado da batalha dos testes da costura da J (j-dom-costura, estado-janela-salvar): o `CanalArcade` real com o F1 real (`EstadoPainel`), ligados à J
// por um par de canais de mentira que clonam a mensagem (structuredClone, como o BroadcastChannel). Só o `salvar` do F1 é de mentira: grava no F1 como o
// POST ao disco, atrás de um portão que o teste abre e fecha. O catálogo é o da fixture pequena (j-dom-fixture.ts; o teste a injeta com vi.mock em
// `listarParametros`).
import { EstadoPainel } from '../../src/tools/painel/estado.ts';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import { botoesArcade } from '../../src/tools/painel-arcade/modelo.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import type { Mensagem } from '../../src/tools/painel-arcade/protocolo.ts';
import type { GolpesLigados } from '../../src/tools/controles/controlador.ts';
import { CanalArcade } from '../../src/tools/visao/canal-arcade.ts';
import type { PainelDoCanal } from '../../src/tools/visao/canal-arcade.ts';
import type { CanalMinimo } from '../../src/tools/visao/canal-arcade-tipos.ts';
import { CATALOGO_MINI, DADOS_MINI, IDS_MINI } from './j-dom-fixture.ts';

export const BOTOES = botoesArcade(CATALOGO_MINI);
const doArcade = Object.fromEntries(BOTOES.map((s) => [s.chave, s.valorSi]));
export const PADROES = { arcade: doArcade, realista: doArcade, pura: doArcade };
const golpe = (id: string) => EM_TESTE.find((i) => i.id === id)!;
export const [INVESTIDA, BLOQUEIO, CPU] = [golpe('investida'), golpe('bloqueio'), golpe('cpu')];
const solto = (): Promise<void> => new Promise((r) => { setImmediate(r); });
export const esperar = async (): Promise<void> => { for (let i = 0; i < 8; i++) await solto(); };

/** Um relógio que o teste avança (no main é o do navegador): `avancar(ms)` roda o que venceu, em ordem. */
export function relogioFalso() {
  let agora = 0, proximo = 1;
  const fila = new Map<number, { quando: number; acao: () => void }>();
  return {
    agendar: (acao: () => void, ms: number): unknown => { fila.set(proximo, { quando: agora + ms, acao }); return proximo++; },
    cancelar: (id: unknown): void => { fila.delete(id as number); },
    avancar: (ms: number): void => {
      const fim = agora + ms;
      for (;;) {
        const vencidos = [...fila].filter(([, t]) => t.quando <= fim).sort((a, b) => a[1].quando - b[1].quando);
        if (vencidos.length === 0) break;
        const [id, t] = vencidos[0]!;
        fila.delete(id); agora = t.quando; t.acao();
      }
      agora = fim;
    },
    pendentes: (): number => fila.size,
  };
}

/** `batalha: false` = a janela abre sem batalha (ninguém responde). */
export function montarBatalha(opcoes: { batalha?: boolean } = {}) {
  const f1 = new EstadoPainel(CATALOGO_MINI, {});
  const ligados: GolpesLigados = { investida: false, bloqueio: false, desvio: false, cpu: false };
  const pedidos: string[][] = [], enviadas: Mensagem[] = [];
  let portao: Promise<void> = Promise.resolve(), abrir = (): void => {}, grava = true;
  const painel: PainelDoCanal = {
    mudar: (k, v) => f1.mudar(k, v), valorDe: (k) => f1.valorDe(k), alterada: (k) => f1.alterada(k), digitando: () => false,
    salvar: async (filtro = () => true) => {
      const ks = [...f1.pendentes().keys()].filter(filtro);
      pedidos.push(ks);
      await portao;
      if (grava) for (const k of ks) f1.marcarSalvo(k); // o POST deu certo: o F1 marca como salvo (antes do `salvou`)
      return `salvou ${ks.join(',')}`;
    },
  };
  const pontaJ: CanalMinimo = { onmessage: null, postMessage: () => {} }, pontaBatalha: CanalMinimo = { onmessage: null, postMessage: () => {} };
  pontaJ.postMessage = (m) => { enviadas.push(m as Mensagem); const c = structuredClone(m); queueMicrotask(() => pontaBatalha.onmessage?.({ data: c })); };
  pontaBatalha.postMessage = (m) => { const c = structuredClone(m); queueMicrotask(() => pontaJ.onmessage?.({ data: c })); };
  const ligacao = {
    painel, ids: [...IDS_MINI], indices: [0, 1] as [number, number], lancar: () => {}, semente: () => 1, replay: () => false, golpes: () => ligados,
  };
  const batalha = opcoes.batalha === false ? null : new CanalArcade(ligacao, DADOS_MINI, pontaBatalha, null);
  return {
    batalha, f1, pontaJ, enviadas, pedidos, ligados, daBatalha: pontaBatalha,
    fechar: (): void => { portao = new Promise((r) => { abrir = r; }); }, abrir: (): void => abrir(), falhar: (): void => { grava = false; },
    /** a batalha responde algo que a J não pediu (Salvar no perfil, Padrão): um `salvou` de outra origem */
    salvouDeOutraOrigem: (texto: string): void => pontaBatalha.postMessage(P.salvou(texto)),
  };
}
