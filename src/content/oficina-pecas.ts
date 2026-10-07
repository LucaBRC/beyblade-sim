// claude---(oficina-tela)
// Oficina, parte 3 (a tela usa): as peças de cada encaixe com o motivo de bloqueio, e a troca de uma peça (ponta 4D tira o track,
// ponta comum devolve o que estava ou o do bey de fábrica da ponta). Puro sobre `Dados`, sem física: o encaixe é o de
// oficina-encaixe.ts (validarEncaixe) e a montagem a de oficina-combo.ts (montarBey), as mesmas que o jogo usa.
import type { Dados } from './carregar.ts';
import { montarBey } from './oficina-combo.ts';
import { validarEncaixe } from './oficina-encaixe.ts';
import type { PecasDoCombo } from './oficina-encaixe.ts';
import type { Bey } from './tipos.ts';
import { beyNativo } from '../core/peca-nativa.ts'; // claude---(juntar-6)

export type Encaixe = keyof PecasDoCombo;
/** na ordem do mockup (de cima para baixo) */
export const ENCAIXES: readonly Encaixe[] = ['face', 'clearWheel', 'metalWheel', 'track', 'tip'];
const MAPA = { face: 'faces', clearWheel: 'clearWheels', metalWheel: 'metalWheels', track: 'tracks', tip: 'tips' } as const;

export interface EstadoOficina {
  readonly pecas: PecasDoCombo;
  /** o track que a ponta 4D tirou (volta quando a ponta for comum de novo) */
  readonly trackGuardado?: string;
}

export interface PecaDisponivel {
  readonly id: string;
  readonly nome: string;
  /** o bey de fábrica de onde a peça vem (o nativo de src/core/peca-nativa.ts: o mesmo da malha mostrada) */
  readonly origem: Bey | undefined;
  /** null = encaixa; senão o motivo curto (o cartão) e o completo (o hover) */
  readonly bloqueio: { readonly curto: string; readonly completo: string } | null;
  /** aviso de sistema (4D): monta, mas a montagem não foi medida. claude---(oficina-sem-hybrid) o Hybrid não avisa mais */
  readonly aviso: string | null;
}

const porId = (a: Bey, b: Bey): number => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/**
 * O bey de fábrica nativo da peça (`beyNativo`, src/core/peca-nativa.ts: o mesmo da malha mostrada e da cor), ou undefined.
 * claude---(juntar-6) antes era o primeiro em ordem de id, que mudava quando entrava um bey novo de id menor.
 */
export function origemDaPeca(dados: Pick<Dados, 'beys'>, encaixe: Encaixe, id: string): Bey | undefined {
  const usam = [...dados.beys.values()].filter((b) => b.pecas[encaixe] === id).sort(porId);
  const nativo = beyNativo(encaixe, id, usam.map((b) => b.id));
  return usam.find((b) => b.id === nativo);
}

const quatroD = (dados: Dados, tip: string): boolean => dados.tips.get(tip)?.fundo4d !== undefined;

/** Troca a peça do encaixe. Ponta 4D tira o track (e guarda); ponta comum sem track devolve o guardado ou o do bey de fábrica da ponta. */
export function trocarPeca(dados: Dados, e: EstadoOficina, encaixe: Encaixe, id: string): EstadoOficina {
  if (encaixe !== 'tip') return { ...e, pecas: { ...e.pecas, [encaixe]: id } };
  const { track, ...resto } = e.pecas;
  if (quatroD(dados, id)) return { pecas: { ...resto, tip: id }, ...(track ?? e.trackGuardado ? { trackGuardado: track ?? e.trackGuardado } : {}) };
  const devolve = track ?? e.trackGuardado ?? origemDaPeca(dados, 'tip', id)?.pecas.track ?? [...dados.tracks.keys()].sort()[0];
  return { pecas: { ...resto, tip: id, ...(devolve ? { track: devolve } : {}) } };
}

/** O motivo curto do cartão (o mockup: "L-Drago não mistura"); o completo vai no hover. */
export function motivoCurto(dados: Dados, erro: string): string {
  const cubo = /a roda '([^']+)' tem o cubo fechado/.exec(erro);
  if (cubo) return `${nomeDaRoda(dados, cubo[1]!)} não mistura`;
  const bloq = /é do (.+), que não mistura/.exec(erro); // claude---(oficina-regras)
  if (bloq) return `${bloq[1]!.split(' ').slice(0, -1).join(' ') || bloq[1]} não mistura`;
  if (/giro esquerdo só com giro esquerdo/.test(erro)) return 'giro esquerdo só com esquerdo';
  if (/\(par exclusivo da Hasbro\)/.test(erro)) return 'par exclusivo'; // claude---(hybrid-regra)
  if (/é um fundo 4D \(inclui o track\)/.test(erro)) return 'fundo 4D: sem track';
  if (/precisa ser um fundo 4D/.test(erro)) return 'precisa de track';
  if (/não existe/.test(erro)) return 'peça não existe';
  if (/não está em nenhum bey de fábrica/.test(erro)) return 'sem bey de referência';
  return 'não encaixa';
}

const nomeDaRoda = (dados: Dados, id: string): string => {
  const b = origemDaPeca(dados, 'metalWheel', id);
  return b ? b.nome.split(' ').slice(0, -1).join(' ') || b.nome : id;
};

/** Por que o combo não monta (o primeiro erro), ou null; e o aviso de sistema. Sem compilar (barato: serve para a grade inteira). */
export function conferir(dados: Dados, pecas: PecasDoCombo): { erro: string | null; aviso: string | null } {
  const enc = validarEncaixe(dados, pecas);
  if (enc.erros.length > 0) return { erro: enc.erros[0]!, aviso: null };
  const m = montarBey(dados, pecas, { id: 'combo-conferir' });
  return { erro: 'erro' in m ? m.erro : null, aviso: enc.avisos[0] ?? null };
}

/** As peças do encaixe, em ordem de id (a tela ordena pelo nome que mostra), cada uma com o combo que daria (pela troca acima) conferido. */
export function pecasDisponiveis(dados: Dados, e: EstadoOficina, encaixe: Encaixe): PecaDisponivel[] {
  const mapa = dados[MAPA[encaixe]] as ReadonlyMap<string, { nome: string }>;
  const ponta4D = quatroD(dados, e.pecas.tip);
  return [...mapa.entries()].map(([id, p]) => {
    let bloqueio: PecaDisponivel['bloqueio'] = null, aviso: string | null = null;
    if (encaixe === 'track' && ponta4D) {
      bloqueio = { curto: 'ponta 4D: sem track', completo: `a ponta '${e.pecas.tip}' é um fundo 4D (já faz o papel do track): troque a ponta antes` };
    } else {
      const c = conferir(dados, trocarPeca(dados, e, encaixe, id).pecas);
      if (c.erro) bloqueio = { curto: motivoCurto(dados, c.erro), completo: c.erro };
      aviso = c.aviso;
    }
    return { id, nome: p.nome, origem: origemDaPeca(dados, encaixe, id), bloqueio, aviso };
  }).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
