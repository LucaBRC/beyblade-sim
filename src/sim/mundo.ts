// claude---(sim-mundo)
// O mundo da simulação e o passo fixo de 2 kHz. Ordem do passo:
// gravidade em todos → contatos de todos, resolvidos juntos (impulsos.ts) → para cada corpo: arrasto do
// ar → posição → rotação livre exata → saiu da arena? → parou?
// claude---(sim-impulsos) as fases separadas deixam os contatos de vários corpos no mesmo laço
import { v, add, scale, dot, UP } from '../core/vec3.ts';
import { acos, atan2 } from '../core/trig/index.ts'; // claude---(troca-trig) trig própria
import { rotate } from '../core/quat.ts';
import { criarPrng } from '../core/prng.ts';
import type { Prng } from '../core/prng.ts';
import { hashNumeros } from '../core/hash.ts';
import type { BeySpec } from './bey-spec.ts';
import type { Chao } from './chao.ts';
import type { Comando, Fato } from './comandos.ts';
import type { Arena } from './arena.ts';
import { foraDaArena, saidaNoAngulo } from './arena.ts';
import type { TabelaMateriais } from './materiais.ts';
import { tabelaUniforme } from './materiais.ts';
import type { ContatoImpulso } from './impulsos.ts';
import { corrigirPosicoes, resolverContatos } from './impulsos.ts';
import { criarCorpo, eixo, giro } from './corpo.ts';
import type { Corpo } from './corpo.ts';
import { aplicarArrasto } from './contato-chao.ts';
import { fluxoLivre } from './fluxo-livre.ts';
// claude---(manifold) a coleta dos contatos foi para contatos-passo.ts; manifold e warm start por flag
import { coletarContatos, paresComImpulso } from './contatos-passo.ts';
import { ajustarPosicoes, numerosDuracao, subpassosBeys } from './subpassos-beys.ts'; // claude---(contato-duracao)
import type { ContatosDoPasso } from './contatos-passo.ts';
import { configContato } from './manifold.ts';
import type { ConfigContato } from './manifold.ts';
import { resolverManifold, numerosDoCache, type CacheContatos } from './warm-start.ts';
import type { Aquecimento } from './impulsos.ts';
import { novoDiagnostico, type DiagnosticoBloco } from './bloco.ts';
// claude---(fatos-contato)
import { aplicarImpulsoDoComando, validarImpulso } from './comando-impulso.ts';
import { fatosDeContato, validarFatosContato } from './fatos-contato.ts';
import type { FatosContato } from './fatos-contato.ts';
// claude---(arcade-choque) regras arcade (só a batalha liga) e o lançamento fora do mundo
import { numerosArcade, regrasArcade, type RegrasArcade } from './arcade.ts';
import { ganchosDeGiro } from './arcade-contatos.ts';
import { lancar } from './lancar.ts';

export const DT = 1 / 2000;
export const GRAVIDADE = 9.81;
/** abaixo disso (rad/s) o bey é dado como parado */
export const GIRO_MINIMO = 5;

export interface Mundo {
  tick: number;
  readonly corpos: Corpo[];
  readonly chao: Chao;
  readonly fila: Comando[];
  readonly prng: Prng;
  /** coeficientes por par de materiais (contorno × chão e bey × bey) */
  readonly materiais: TabelaMateriais;
  /** null: ninguém sai */
  readonly arena: Arena | null;
  /** pares (i·n + j, i < j) que tiveram impulso no tick anterior: o choque é o primeiro tick de uma sequência */
  emContato: ReadonlySet<number>;
  // claude---(manifold)
  /** manifold (ligado por padrão) e warm start (desligado por padrão) */
  readonly contato: ConfigContato;
  /** impulsos do passo anterior por par, para o warm start (com o warm start ligado, entra no hash) */
  cacheContatos: CacheContatos;
  /** contatos e impulsos do último passo (telemetria e testes; não entra no hash) */
  ultimoPasso: { readonly coleta: ContatosDoPasso; readonly impulsos: readonly number[]; readonly aquecimento?: readonly (Aquecimento | null)[] } | null;
  /** contadores do bloco do manifold (singulares, sem solução, resíduo; fora do hash) */
  readonly diagnostico: DiagnosticoBloco;
  readonly fatosContato?: FatosContato; // claude---(fatos-contato) ausente: sem o fato 'contato'
  readonly dt: number; // claude---(passo-configuravel) s por tick
  readonly arcade: RegrasArcade; // claude---(arcade-choque) SEM_ARCADE = a física pura; com regras, entra no hash
}

export interface OpcoesMundo {
  readonly chao: Chao;
  readonly beys: readonly BeySpec[];
  readonly semente: number;
  /** padrão: sem atrito e sem quique */
  readonly materiais?: TabelaMateriais;
  readonly arena?: Arena;
  /** claude---(manifold) padrão: CONTATO_PADRAO (manifold ligado, warm start desligado) */
  readonly contato?: Partial<ConfigContato>;
  readonly fatosContato?: FatosContato; // claude---(fatos-contato) só saída: não muda o estado nem o hash; desligado por padrão
  readonly dt?: number; // claude---(passo-configuravel) s; padrão DT (2 kHz)
  readonly arcade?: Partial<RegrasArcade>; // claude---(arcade-choque) padrão: sem regras
}

export function criarMundo(opcoes: OpcoesMundo): Mundo {
  validarFatosContato(opcoes.fatosContato); // claude---(fatos-contato)
  const dt = opcoes.dt ?? DT; if (!(dt > 0 && dt <= 1 / 500)) throw new Error(`dt ${dt}: tem de estar em (0, 1/500] s`); // claude---(passo-configuravel)
  return {
    tick: 0, dt, corpos: opcoes.beys.map(criarCorpo), chao: opcoes.chao, fila: [], prng: criarPrng(opcoes.semente),
    materiais: opcoes.materiais ?? tabelaUniforme({ atrito: 0, restituicao: 0 }), arena: opcoes.arena ?? null,
    emContato: new Set(), contato: configContato(opcoes.contato), arcade: regrasArcade(opcoes.arcade), // claude---(arcade-choque)
    cacheContatos: new Map(), ultimoPasso: null, diagnostico: novoDiagnostico(), // claude---(manifold)
    ...(opcoes.fatosContato ? { fatosContato: opcoes.fatosContato } : {}), // claude---(fatos-contato)
  };
}

export function enfileirar(m: Mundo, c: Comando): void {
  if (c.tick < m.tick) throw new Error(`comando para o tick ${c.tick}, mas o mundo já está no ${m.tick}`);
  if (!m.corpos[c.corpo]) throw new Error(`comando para o corpo ${c.corpo}, que não existe`);
  if (c.tipo === 'impulso') validarImpulso(c); // claude---(fatos-contato)
  m.fila.push(c);
}

// claude---(sim-roda-chao) tombou = inclinado demais com o contorno no chão
/** acima disso (rad), com o contorno encostando no chão, o bey é dado como tombado */
export const INCLINACAO_TOMBO = (60 * Math.PI) / 180;

/** Avança um tick e devolve os fatos dele. */
export function passo(m: Mundo): Fato[] {
  const fatos: Fato[] = [];
  for (const cmd of m.fila.filter((c) => c.tick === m.tick)) {
    // claude---(fatos-contato) o especial entra na mesma fila, na ordem em que foi enfileirado
    if (cmd.tipo === 'impulso') { aplicarImpulsoDoComando(m.corpos[cmd.corpo] as Corpo, cmd); continue; }
    lancar(m.chao, m.corpos[cmd.corpo] as Corpo, cmd.params); // claude---(arcade-choque) lancar.ts
    fatos.push({ tick: m.tick, tipo: 'lancou', corpo: cmd.corpo });
  }
  const ativos = m.corpos.filter((c) => c.ativo);
  for (const c of ativos) c.v = v(c.v.x, c.v.y - GRAVIDADE * m.dt, c.v.z);
  // contatos de todos os corpos: a ponta primeiro (com um corpo só, a ordem do 1A)
  // claude---(manifold) coleta em contatos-passo.ts; com warm start, os grupos começam do impulso guardado
  // claude---(fatos-contato) rótulos no índice dos contatos, só no tick em que o fato sai
  const emitir = m.fatosContato !== undefined && m.tick % m.fatosContato.cada === 0;
  const dur = m.contato.duracao ? subpassosBeys(m.corpos, m.materiais, m.contato, m.dt) : null; // claude---(contato-duracao)
  const coleta = coletarContatos(m, ativos, m.dt, emitir);
  const { contatos, indicePonta } = coleta;
  // claude---(arcade-choque) só com as regras: o impulso pedido sem teto (VFX) e a devolução do giro (ponta, pancada)
  const livres = m.arcade.forcaChoque === null ? undefined : ([] as number[]);
  const extra = { ...(livres ? { livres } : {}), ...ganchosDeGiro(m.arcade) };
  let impulsos: number[], aquecimento: readonly (Aquecimento | null)[] = [];
  if (m.contato.manifold || m.contato.warmStart) ({ impulsos, cache: m.cacheContatos, aquecimento } = resolverManifold(contatos, coleta.grupos, m.cacheContatos, m.contato, m.dt, m.diagnostico, extra));
  else impulsos = resolverContatos(contatos, m.dt, extra);
  m.ultimoPasso = { coleta, impulsos, aquecimento };
  const agora = new Set<number>();
  const pares = paresComImpulso(coleta, impulsos, livres); // claude---(contato-duracao) a conta de antes, em contatos-passo.ts
  if (dur) pares.push(...dur.pares);
  for (const p of pares) {
    agora.add(p.chave);
    if (!m.emContato.has(p.chave)) fatos.push({ tick: m.tick, tipo: 'choque', a: p.i, b: p.j, impulso: p.jn, ...(p.livre !== undefined ? { impulsoLivre: p.livre } : {}), materiais: p.materiais });
  }
  m.emContato = agora;
  // claude---(fatos-contato) o único ponto de extração: depois do solver, antes de integrar (um fato por ponto ativo)
  if (emitir) fatos.push(...fatosDeContato(m.tick, contatos, impulsos, coleta.rotulos, m.corpos, m.dt));

  m.corpos.forEach((c, i) => {
    if (!c.ativo) return;
    const ip = indicePonta.get(c);
    const kp = ip === undefined ? null : (contatos[ip] as ContatoImpulso);
    c.contato = kp ? { ponto: kp.ponto, normal: kp.normal, N: (impulsos[ip as number] as number) / m.dt } : null;
    aplicarArrasto(c, m.dt);
    c.p = add(c.p, scale(c.v, m.dt));
    c.q = fluxoLivre(c.q, c.L, c.spec.I1, c.spec.I3, m.dt);
    if (m.arena && foraDaArena(m.arena, c.p.x, c.p.z)) {
      c.ativo = false;
      fatos.push({ tick: m.tick, tipo: 'saiu', corpo: i, saida: saidaNoAngulo(m.arena, atan2(c.p.z, c.p.x)) });
      return;
    }
    const tombou = inclinacao(c) > INCLINACAO_TOMBO && coleta.tocaRoda.has(c);
    const motivo = Math.abs(giro(c)) < GIRO_MINIMO ? 'sem-giro' : tombou ? 'tombou' : null;
    if (motivo) {
      c.ativo = false;
      fatos.push({ tick: m.tick, tipo: 'parou', corpo: i, motivo });
    }
  });
  if (dur) ajustarPosicoes(dur); // claude---(contato-duracao)
  corrigirPosicoes(coleta.corrigir);
  m.tick++;
  return fatos;
}

/** Hash do estado inteiro: tick, PRNG e cada corpo. */
export function hashMundo(m: Mundo): string {
  const numeros: number[] = [m.tick, m.prng.estado];
  for (const c of m.corpos) {
    numeros.push(c.ativo ? 1 : 0, c.p.x, c.p.y, c.p.z, c.v.x, c.v.y, c.v.z, c.q.x, c.q.y, c.q.z, c.q.w, c.L.x, c.L.y, c.L.z);
  }
  // claude---(sim-beys) vazio no solo: os hashes do 1A não mudam
  numeros.push(...[...m.emContato].sort((x, y) => x - y));
  if (m.contato.warmStart) numeros.push(...numerosDoCache(m.cacheContatos)); // claude---(manifold) estado entre ticks
  if (m.dt !== DT) numeros.push(m.dt); // claude---(passo-configuravel) os replays a 2 kHz não mudam
  numeros.push(...numerosArcade(m.arcade)); // claude---(arcade-choque) vazio sem regras
  if (m.contato.duracao) numeros.push(...numerosDuracao(m.contato.duracao)); // claude---(contato-duracao) desligado: nada
  return hashNumeros(numeros);
}

/** Ângulo do eixo com a vertical, rad. */
export const inclinacao = (c: Corpo): number => {
  const cosseno = Math.max(-1, Math.min(1, dot(eixo(c), UP)));
  return acos(cosseno); // claude---(troca-trig)
};

/** Ponto mais baixo do fundo da ponta no mundo (para trilhas). */
export const fundoDaPonta = (c: Corpo) => add(c.p, rotate(c.q, v(0, -c.spec.l, 0)));
