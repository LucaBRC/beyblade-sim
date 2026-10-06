// claude---(replay-visao)
// Replay gravado na visão (`?replay=<nome>` abre tests/replays/<nome>.json): o mundo sai de `montarMundoDoReplay`, a
// mesma montagem do `rodarReplay` do Node, e cada tick passa pelo `avancar` da batalha (como no laço de quadro). A cada
// tick com hash gravado a sessão calcula `hashMundo` e compara: o HUD diz "hash ok" ou "DIVERGIU" (prova de que o
// navegador reproduz o Node). Os fatos de contato do VFX ficam ligados: são só saída, fora do hash.
// Também aqui: o avanço tick a tick da pausa (tecla `.`), que vale para a batalha normal.

import type * as THREE from 'three';
import type { Dados } from '../../content/carregar.ts';
import { giroDoLancador } from '../../content/compilar-lancador.ts';
import { compilarEstadio } from '../../content/compilar-estadio.ts';
import type { ChaoLab } from '../../sim/chao-lab.ts';
import type { OpcoesMundo } from '../../sim/mundo.ts';
import { DT, hashMundo } from '../../sim/mundo.ts';
import { dadosDoReplay, montarMundoDoReplay } from '../replay.ts'; // claude---(soleira-ajuste) dadosDoReplay
import type { Replay } from '../replay.ts';
import { CADA_CONTATO, avancar } from './batalha.ts';
import type { Choque, Contexto, Rodada } from './batalha.ts';
import { malhaEstadio } from './cena.ts';
import { coresDoEstadio } from './cores-estadio.ts'; // claude---(estadios-cor)
import type { EstadioVisao } from './estadio-visao.ts';
import { malhaParede, malhaPiso } from './lab/malha-lab.ts';
import { MAX_TICKS_POR_QUADRO } from './vfx/ciclo.ts';

/** O nome vem da URL: só minúsculas, dígitos, hífen e barra (nada de ponto, então nada de `..`). */
export const nomeValido = (nome: string): boolean => /^[a-z0-9/-]+$/.test(nome);

/** Os replays de `sem-manifold/` são gravados com o manifold e o warm start desligados (tests/replays/sem-manifold.test.ts);
 * o formato do replay não guarda isso, então a pasta decide. */
export const contatoDoNome = (nome: string): OpcoesMundo['contato'] | undefined =>
  nome.startsWith('sem-manifold/') ? { manifold: false, warmStart: false } : undefined;

/** Busca `tests/replays/<nome>.json` (o Vite serve o arquivo cru) e confere o formato. */
export async function carregarReplay(nome: string, buscar: (url: string) => Promise<Response> = (u) => fetch(u)): Promise<Replay> {
  if (!nomeValido(nome)) throw new Error(`nome de replay inválido: "${nome}" (só a-z, 0-9, - e /)`);
  const url = `/tests/replays/${nome}.json`;
  const resposta = await buscar(url);
  if (!resposta.ok) throw new Error(`${url}: HTTP ${resposta.status}`);
  // o Vite responde 200 com o index.html (fallback de SPA) quando o arquivo não existe
  const tipo = resposta.headers.get('content-type') ?? '';
  if (!tipo.includes('json')) throw new Error(`${url}: não encontrado (veio ${tipo || 'sem tipo'}, não JSON)`);
  const r = JSON.parse(await resposta.text()) as Replay;
  if (!Array.isArray(r.beys) || !Array.isArray(r.comandos) || !Array.isArray(r.hashes) || typeof r.ticks !== 'number') {
    throw new Error(`${url}: não tem o formato de replay`);
  }
  if (r.beys.length !== 2) throw new Error(`${url}: a visão abre só replays de 2 beys (este tem ${r.beys.length})`);
  return r;
}

/** Quem recebe cada tick: o núcleo do VFX (o relógio é para o passo a passo alcançar o sim). */
export interface AlvoTick {
  aoTick(rodada: Rodada, choques: readonly Choque[]): void;
  readonly relogio: { tRender: number; congelado: number };
}

export class SessaoReplay {
  /** parede ainda não gasta em ticks, s (como no Ciclo) */
  acumulado = 0;
  conferidos = 0;
  ultimoOk: number | null = null;
  divergiu: { tick: number; esperado: string; obtido: string } | null = null;
  ctx!: Contexto;
  readonly nome: string;
  readonly replay: Replay;
  readonly dados: Dados;
  private readonly gravados: Map<number, string>;

  constructor(nome: string, replay: Replay, dados: Dados) {
    this.nome = nome; this.replay = replay; this.dados = dados;
    this.gravados = new Map(replay.hashes.map((h) => [h.tick, h.hash]));
  }

  /** Rodada do zero (também é o R da tela): mundo montado como no `rodarReplay`, conferência zerada. */
  nova(): Rodada {
    const r = this.replay, d = this.dados;
    const mundo = montarMundoDoReplay(r, d, contatoDoNome(this.nome), { cada: CADA_CONTATO });
    if (!mundo.arena) throw new Error('replay sem arena');
    this.ctx = {
      dados: d, chao: mundo.chao, materiais: mundo.materiais, arena: mundo.arena,
      omegaLancador: giroDoLancador(d) /* claude---(fonte-unica) */,
    };
    this.acumulado = 0; this.conferidos = 0; this.ultimoOk = null; this.divergiu = null;
    const specs = [mundo.corpos[0]!.spec, mundo.corpos[1]!.spec] as const;
    return { mundo, semente: r.semente, specs, fatos: [], ultimos: [], resultado: null };
  }

  fim(rodada: Rodada): boolean { return rodada.mundo.tick >= this.replay.ticks; }

  /** Ticks que ainda cabem até o fim do replay. */
  restante(rodada: Rodada): number { return Math.max(0, this.replay.ticks - rodada.mundo.tick); }

  /** Depois de cada tick: se há hash gravado nele, compara (a primeira divergência fica). */
  conferir(rodada: Rodada): void {
    const t = rodada.mundo.tick, esperado = this.gravados.get(t);
    if (esperado === undefined) return;
    const obtido = hashMundo(rodada.mundo);
    if (obtido !== esperado) { this.divergiu ??= { tick: t, esperado, obtido }; return; }
    this.conferidos++;
    this.ultimoOk = t;
  }

  /** Um quadro, como `Ciclo.quadro`, mas o fim é o último tick do replay (o resultado da rodada não para nada). */
  quadro(
    dtReal: number, escala: number, pausado: boolean, rodada: Rodada, ctx: Contexto, nucleo: AlvoTick & { quadro(d: number, e: number, t: number): number }
  ): number {
    if (!pausado && !this.fim(rodada)) this.acumulado += dtReal * escala;
    const n = Math.min(Math.floor(this.acumulado / DT), MAX_TICKS_POR_QUADRO);
    const andou = avancarTicks(n, rodada, ctx, nucleo, this);
    this.acumulado = this.fim(rodada) ? 0 : this.acumulado - andou * DT;
    nucleo.quadro(dtReal, pausado ? 0 : escala, rodada.mundo.tick * DT);
    return andou;
  }

  /** Linhas do HUD: progresso, conferência e o fim. */
  texto(rodada: Rodada): string {
    const r = this.replay, total = r.hashes.length, d = this.divergiu;
    const primeiro = r.hashes[0]?.tick ?? r.ticks;
    const estado = d ? `DIVERGIU no tick ${d.tick} (gravado ${d.esperado}, obtido ${d.obtido})`
      : this.ultimoOk === null ? `aguardando o 1º hash (tick ${primeiro})`
      : `tick ${this.ultimoOk} · hash ok (${this.conferidos}/${total})`;
    const linhas = [`replay ${this.nome} · ${r.lab ? 'laboratório' : r.estadio} · tick ${rodada.mundo.tick}/${r.ticks} · R recomeça`, estado];
    if (this.fim(rodada)) linhas.push(`FIM DO REPLAY · ${d ? `DIVERGIU no tick ${d.tick}` : `${this.conferidos}/${total} hashes ok`} · R repete o replay`);
    return linhas.join('\n');
  }
}

/**
 * Avança até `n` ticks pelo caminho do laço de quadro (`avancar` + `aoTick` do VFX). Sem sessão, para no fim da rodada
 * (como o Ciclo); com sessão, ignora o resultado, não passa do último tick do replay e confere cada tick.
 */
export function avancarTicks(n: number, rodada: Rodada, ctx: Contexto, alvo: AlvoTick, sessao?: SessaoReplay): number {
  const teto = sessao ? Math.min(n, sessao.restante(rodada)) : n;
  let feitos = 0;
  for (; feitos < teto && (sessao || !rodada.resultado || rodada.mundo.posRodada); feitos++) { // claude---(pos-rodada) com a mesa, segue depois do fim
    alvo.aoTick(rodada, avancar(rodada, ctx));
    sessao?.conferir(rodada);
  }
  return feitos;
}

/** Tecla `.` com a pausa: avança `n` ticks e leva o relógio do render até o sim (pausado ele não anda sozinho). */
export function passoAPasso(n: number, rodada: Rodada, ctx: Contexto, alvo: AlvoTick, sessao?: SessaoReplay): number {
  const feitos = avancarTicks(n, rodada, ctx, alvo, sessao);
  alvo.relogio.congelado = 0;
  alvo.relogio.tRender = Math.max(alvo.relogio.tRender, rodada.mundo.tick * DT);
  return feitos;
}

/** O estádio do replay na tela: BB-10 (grade) ou o laboratório gravado no próprio replay. */
export function estadioDoReplay(s: SessaoReplay): EstadioVisao {
  const r = s.replay, ctx = s.ctx;
  let malhas: THREE.Object3D[];
  if (r.lab) {
    const chao = ctx.chao as ChaoLab, parede = malhaParede(chao);
    malhas = [malhaPiso(chao, ctx.arena.raioFora + 0.03), ...(parede ? [parede] : [])];
  } else { // claude---(soleira-ajuste) claude---(estadios-cor) a paleta de cada estádio, como na visão ao vivo
    const g = compilarEstadio(r.estadio, dadosDoReplay(r, s.dados));
    malhas = [malhaEstadio(g, 2, false, coresDoEstadio(r.estadio, g))];
  }
  return { ctx, malhas, raio: ctx.arena.raioFora, rotulo: `replay ${s.nome}` };
}
