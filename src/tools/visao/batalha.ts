// claude---(visao-batalha)
// A rodada de dois beys: monta o mundo, lança, avança um tick por vez e relata choques e o fim.
// Não desenha nada; a visão só lê `rodada`.

import type { Dados } from '../../content/carregar.ts';
import { resolver } from '../../content/carregar.ts';
import { compilarArena } from '../../content/compilar-arena.ts';
import { compilarBey } from '../../content/compilar-bey.ts';
import { compilarEstadio } from '../../content/compilar-estadio.ts';
import { compilarMateriais } from '../../content/compilar-materiais.ts';
import type { Vec3 } from '../../core/vec3.ts';
import { resultadoDaRodada } from '../../game/placar.ts';
import type { ResultadoRodada } from '../../game/placar.ts';
import type { Arena } from '../../sim/arena.ts';
import type { BeySpec } from '../../sim/bey-spec.ts';
import { criarChaoGrade } from '../../sim/chao-grade.ts';
import type { Chao } from '../../sim/chao.ts';
import type { Fato } from '../../sim/comandos.ts';
import { contatoEntreBeys } from '../../sim/contato-beys.ts';
import type { TabelaMateriais } from '../../sim/materiais.ts';
import { criarMundo, enfileirar, passo, DT } from '../../sim/mundo.ts';
import type { Mundo } from '../../sim/mundo.ts';
import { lancamento } from '../bancada/lancamentos.ts';

export interface Contexto {
  readonly dados: Dados;
  readonly chao: Chao;
  readonly materiais: TabelaMateriais;
  readonly arena: Arena;
  /** giro do lançador, rad/s */
  readonly omegaLancador: number;
}

export interface Rodada {
  readonly mundo: Mundo;
  readonly specs: readonly [BeySpec, BeySpec];
  readonly fatos: Fato[];
  /** null enquanto ninguém foi eliminado (ou se não há regras) */
  resultado: ResultadoRodada | null;
}

export interface Choque { readonly ponto: Vec3; readonly normal: Vec3; readonly tick: number }

export function criarContexto(dados: Dados, estadio = 'bb10'): Contexto {
  return {
    dados,
    chao: criarChaoGrade(compilarEstadio(estadio, dados)),
    materiais: compilarMateriais(dados),
    arena: compilarArena(estadio, dados),
    omegaLancador: dados.fisica ? resolver(dados.fisica.lancadorRpm, 'fisica.lancadorRpm', dados.tuning) : 500,
  };
}

/** Rodada nova: bey `vermelho` (lado 0) e bey `azul` (lado 1), lançamento normal, sem perturbação. */
export function novaRodada(ctx: Contexto, vermelho: string, azul: string): Rodada {
  const specs: [BeySpec, BeySpec] = [compilarBey(vermelho, ctx.dados), compilarBey(azul, ctx.dados)];
  const mundo = criarMundo({ chao: ctx.chao, beys: specs, semente: 1, materiais: ctx.materiais, arena: ctx.arena });
  specs.forEach((spec, lado) =>
    enfileirar(mundo, { tick: 0, tipo: 'lancar', corpo: lado, params: lancamento(spec, lado as 0 | 1, 'normal', ctx.omegaLancador) }),
  );
  return { mundo, specs, fatos: [], resultado: null };
}

/** Avança um tick. Devolve os choques do tick (o ponto é recalculado logo depois do passo). */
export function avancar(r: Rodada, ctx: Contexto): Choque[] {
  const { mundo } = r;
  const fatos = passo(mundo);
  r.fatos.push(...fatos);
  const choques: Choque[] = [];
  for (const f of fatos) {
    if (f.tipo !== 'choque') continue;
    const k = contatoEntreBeys(mundo.corpos[f.a]!, mundo.corpos[f.b]!, mundo.materiais, DT);
    if (k) choques.push({ ponto: k.contato.ponto, normal: k.contato.normal, tick: f.tick });
  }
  if (ctx.dados.regras) r.resultado = resultadoDaRodada(r.fatos, ctx.dados.regras);
  return choques;
}
