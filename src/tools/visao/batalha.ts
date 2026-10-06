// claude---(visao-batalha)
// A rodada de dois beys: monta o mundo, lança, avança um tick por vez e relata choques e o fim.
// Não desenha nada; a visão só lê `rodada`.

import type { Dados } from '../../content/carregar.ts';
import { giroDoLancador } from '../../content/compilar-lancador.ts';
import { compilarArena } from '../../content/compilar-arena.ts';
import { compilarBey } from '../../content/compilar-bey.ts';
import { compilarArcade, comArcade } from '../../content/compilar-arcade.ts'; // claude---(arcade-choque)
import type { ArcadeDaBatalha } from '../../content/compilar-arcade.ts'; // claude---(janela-arcade)
import { arcadeDaRodada } from '../../content/atributos-rodada.ts'; // claude---(firmeza-eixo)
import type { AjusteAtributos } from '../../content/ajuste-atributos.ts'; // claude---(painel-j)
import { compilarEstadio } from '../../content/compilar-estadio.ts';
import { compilarMateriais } from '../../content/compilar-materiais.ts';
import { compilarMesa } from '../../content/compilar-mesa.ts'; // claude---(pos-rodada)
import type { Mesa } from '../../sim/mesa.ts';
import type { Vec3 } from '../../core/vec3.ts';
import { resultadoDaRodada } from '../../game/placar.ts';
import { barraDeGiro, desempatePeloRelogio, tickDoRelogio } from '../../game/relogio.ts'; // claude---(batalha-serie-relogio)
import { relogioDaPartida } from '../../content/partida-ligada.ts'; // claude---(batalha-serie-relogio)
import type { RegrasRelogio } from '../../game/relogio.ts'; // claude---(batalha-serie-relogio)
import { giro } from '../../sim/corpo.ts'; // claude---(batalha-serie-relogio)
import { pontoDeReserva } from './choque-ponto.ts'; // claude---(debug-c)
import { criarGravacao, registrarHash } from './rodada-replay.ts'; // claude---(replay-tela)
import type { Gravacao } from './rodada-replay.ts'; // claude---(replay-tela)
import type { LaboratorioCompilado } from '../../content/compilar-lab.ts'; // claude---(replay-tela)
import type { ResultadoRodada } from '../../game/placar.ts';
import type { Arena } from '../../sim/arena.ts';
import type { BeySpec, Material } from '../../sim/bey-spec.ts';
import { criarChaoGrade } from '../../sim/chao-grade.ts';
import type { Chao } from '../../sim/chao.ts';
import type { Fato } from '../../sim/comandos.ts';
import { contatoEntreBeys } from '../../sim/contato-beys.ts';
import type { TabelaMateriais } from '../../sim/materiais.ts';
import { enfileirar, passo, DT } from '../../sim/mundo.ts';
import { criarMundoDeJogo } from '../../regras/mundo.ts'; // claude---(a2-ganchos)
import type { MundoDeJogo } from '../../regras/mundo.ts'; // claude---(a2-ganchos)
import { comandosDeLancamento, forcasDaRodada } from './forca-rodada.ts'; // claude---(lancamento-forca)
import { criarPrng } from '../../core/prng.ts';
import { criarControlador } from '../controles/controlador.ts'; // claude---(controles-manuais)
import type { Controlador, GolpesLigados } from '../controles/controlador.ts'; // claude---(golpes-no-jogo)

export interface Contexto {
  readonly dados: Dados;
  readonly chao: Chao;
  readonly materiais: TabelaMateriais;
  readonly arena: Arena;
  /** giro do lançador, rad/s */
  readonly omegaLancador: number;
  /** claude---(pos-rodada) a mesa em volta do estádio (só o BB-10); com ela, a rodada liga a pós-rodada. Ausente: congela no fim */
  readonly mesa?: Mesa | null;
  /**
   * claude---(replay-tela) o estádio em grade (id) e, no de laboratório, o laboratório já compilado: o replay gravado da tela os leva consigo. Ausentes: 'bb10'
   */
  readonly estadio?: string;
  readonly lab?: LaboratorioCompilado;
}

export interface Rodada {
  readonly mundo: MundoDeJogo;
  /** claude---(batalha-semente) a semente da rodada. Só ela NÃO repete a partida: o preset, o painel F, os sliders, a CPU e os golpes também
   * entram (claude---(replay-tela) por isso a rodada leva a `gravacao`, e `replayDaRodada` junta o replay que repete a partida de verdade) */
  readonly semente: number;
  readonly specs: readonly [BeySpec, BeySpec];
  readonly fatos: Fato[];
  /** claude---(vfx) todos os fatos do último tick, inclusive `contato` (que não entra em `fatos`: o placar varre `fatos` a cada tick) */
  ultimos: readonly Fato[];
  /** null enquanto ninguém foi eliminado (ou se não há regras) */
  resultado: ResultadoRodada | null;
  /** claude---(arcade-feel) segundos de sim por segundo real (arcade.jogo.velocidade); ausente = 1 (o replay) */
  readonly velocidade?: number;
  /**
   * claude---(replay-tela) a entrada resolvida da rodada e os hashes: `replayDaRodada` (rodada-replay.ts) vira o replay salvável. Ausente nos replays da visão
   */
  readonly gravacao?: Gravacao;
  /** claude---(controles-manuais) os golpes manuais (Z X D e Num 1 2 3, e a CPU): só a rodada ao vivo no modo Arcade; o replay não tem */
  readonly controle?: Controlador;
  /**
   * claude---(batalha-serie-relogio) F2: o relógio da rodada (arcade.partida.relogioS > 0); ausente = sem relógio (o replay e os testes). `omega0` = giro de
   * cada lado aos 0,2 s
   */
  readonly relogio?: { readonly regras: RegrasRelogio; readonly tick: number; readonly omega0: [number, number] };
}

// claude---(batalha-serie-relogio) a barra de giro parte do giro aos 0,2 s (já lançado), a mesma do diagnóstico arcade-batalha
export const TICK_OMEGA0 = 400;

// claude---(vfx) o choque leva o que o VFX precisa dos fatos: impulso, materiais e os corpos
export interface Choque {
  readonly ponto: Vec3; readonly normal: Vec3; readonly tick: number;
  readonly impulso: number; readonly materiais: readonly [Material, Material]; readonly a: number; readonly b: number;
}

// claude---(vfx) o fato `contato` sai a cada 10 ticks (200 Hz): só saída, não muda o hash
export const CADA_CONTATO = 10;

export function criarContexto(dados: Dados, estadio = 'bb10'): Contexto {
  return {
    dados,
    chao: criarChaoGrade(compilarEstadio(estadio, dados)),
    materiais: compilarMateriais(dados),
    arena: compilarArena(estadio, dados, { cristaSegura: true }), // claude---(hash-mesa-fila) a crista que segura é regra de jogo: só a batalha a liga
    omegaLancador: giroDoLancador(dados) /* claude---(fonte-unica) */,
    mesa: compilarMesa(estadio, dados), // claude---(pos-rodada)
    estadio, // claude---(replay-tela)
  };
}

// claude---(batalha-semente) antes era sempre a semente 1 sem perturbação: toda rodada saía igual
/**
 * Rodada nova: bey `vermelho` (lado 0) e bey `azul` (lado 1), lançamento normal perturbado pela semente
 * (posição, ângulo, direção, força, giro e fase da roda), na mesma ordem da bancada (rodarDuelo).
 * claude---(janela-arcade) `arcade`: a camada da rodada; ARCADE_NEUTRO = a física pura (botão da janela arcade).
 */
export function novaRodada(
  ctx: Contexto, vermelho: string, azul: string, semente: number, arcade: ArcadeDaBatalha = compilarArcade(ctx.dados),
  modos: readonly [string?, string?] = [], // claude---(sistema-4d) o modo de cada lado (K)
  ajuste?: AjusteAtributos, // claude---(painel-j) o ajuste do dono sobre ATK/DEF/STA (seleção); sem ele, o medido
  cpu?: readonly [boolean, boolean], // claude---(controles-manuais) que lados a CPU joga (os golpes); ausente = sem golpes (testes, bancada)
  cpuExplicita = true, // claude---(controles-manuais) false: a CPU só joga se controles.cpu.ligado (o ?cpu= e a tecla Y passam true)
  golpes: GolpesLigados = {}, // claude---(golpes-no-jogo) os interruptores do painel F (por cima do tuning)
): Rodada {
  // claude---(arcade-choque) só a batalha liga a camada arcade (data/arcade.ts); o replay roda a física pura
  // claude---(firmeza-eixo) os atributos ATK/DEF/STA de cada lado (com o modo 4D): sem isto a batalha ao vivo rodava com
  // todos em 1 e o dano assimétrico só valia no replay e nos testes. Só no modo Arcade (com dano); o Realista não tem.
  // claude---(painel-j)
  if (arcade.regras.danoEscala !== null && arcade.regras.corpos === null) arcade = arcadeDaRodada(ctx.dados, arcade, [vermelho, azul], modos, ajuste);
  // claude---(firmeza-eixo) o ar de cada lado com o STA dele
  const specs: [BeySpec, BeySpec] = [
    comArcade(compilarBey(vermelho, ctx.dados, modos[0]), arcade, 0), comArcade(compilarBey(azul, ctx.dados, modos[1]), arcade, 1)
  ];
  // claude---(vfx) claude---(pos-rodada)
  const mundo = criarMundoDeJogo(
    {
      chao: ctx.chao, beys: specs, semente, materiais: ctx.materiais, arena: ctx.arena, fatosContato: { cada: CADA_CONTATO }, arcade: arcade.regras,
      ...(ctx.mesa ? { posRodada: { mesa: ctx.mesa } } : {})
    }
  );
  const prng = criarPrng(semente);
  // claude---(lancamento-forca) a força de cada lado (`arcade.lancador`, toggle em teste: ausente = [1, 1], os comandos de antes; a física pura e o Realista
  // não têm)
  for (
    const c of comandosDeLancamento(specs, ctx.omegaLancador, forcasDaRodada(ctx.dados, arcade.lancador, [vermelho, azul], semente, cpu), prng)
  ) enfileirar(mundo, c);
  // claude---(controles-manuais) null fora do modo Arcade
  const controle = cpu ? criarControlador(ctx.dados, arcade.regras, semente, cpu, cpuExplicita, golpes) : null;
  const rel = relogioDaPartida(ctx.dados); // claude---(batalha-serie-relogio)
  const relogio = rel ? { regras: rel, tick: tickDoRelogio(rel.tempoMaxS, DT), omega0: [0, 0] as [number, number] } : null; // claude---(batalha-serie-relogio)
  const gravacao = criarGravacao(ctx, [vermelho, azul], modos, arcade, specs, mundo, semente); // claude---(replay-tela) o estado inicial já resolvido
  // claude---(vfx) claude---(arcade-feel) claude---(batalha-serie-relogio)
  return {
    mundo, semente, specs, gravacao, fatos: [], ultimos: [], resultado: null, velocidade: arcade.velocidade, ...(controle ? { controle } : {}),
    ...(relogio ? { relogio } : {})
  };
}

/** Avança um tick. Devolve os choques do tick (o ponto é recalculado logo depois do passo). */
export function avancar(r: Rodada, ctx: Contexto): Choque[] {
  const { mundo } = r;
  // claude---(controles-manuais) os golpes entram na fila no tick do mundo, antes do passo; acabou a rodada, acabaram os golpes
  if (r.controle) { if (r.resultado) r.controle.controles.encerrar(); else r.controle.antes(mundo); }
  const fatos = passo(mundo);
  r.controle?.depois(fatos); // claude---(controles-manuais)
  r.ultimos = fatos; // claude---(vfx)
  registrarHash(r); // claude---(replay-tela)
  for (const f of fatos) if (f.tipo !== 'contato') r.fatos.push(f);
  const choques: Choque[] = [];
  for (const f of fatos) {
    if (f.tipo !== 'choque') continue;
    const ca = mundo.corpos[f.a]!, cb = mundo.corpos[f.b]!;
    const k = contatoEntreBeys(ca, cb, mundo.materiais, DT);
    const onde = k ? k.contato : pontoDeReserva(ca, cb); // claude---(debug-c) sem contato depois do passo o choque não some
    // claude---(vfx)
    choques.push({ ponto: onde.ponto, normal: onde.normal, tick: f.tick, impulso: f.impulsoLivre ?? f.impulso, materiais: f.materiais, a: f.a, b: f.b });
  }
  if (ctx.dados.regras && !r.resultado) r.resultado = resultadoDaRodada(r.fatos, ctx.dados.regras); // claude---(pos-rodada) registrado uma vez
  if (r.relogio && !r.resultado) { // claude---(batalha-serie-relogio) F2: o relógio só lê; sem eliminação até o tempo, a barra de giro decide
    const w = (k: 0 | 1): number => Math.abs(giro(mundo.corpos[k]!));
    if (mundo.tick === TICK_OMEGA0) { r.relogio.omega0[0] = w(0); r.relogio.omega0[1] = w(1); }
    if (mundo.tick >= r.relogio.tick) r.resultado = desempatePeloRelogio(
      mundo.tick, [barraDeGiro(w(0), r.relogio.omega0[0]), barraDeGiro(w(1), r.relogio.omega0[1])], r.relogio.regras
    );
  }
  return choques;
}
