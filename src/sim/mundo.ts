// claude---(sim-mundo)
// O mundo da simulação e o passo fixo de 2 kHz. Ordem do passo:
// gravidade em todos → contatos de todos, resolvidos juntos (impulsos.ts) → para cada corpo: arrasto do
// ar → posição → rotação livre exata → saiu da arena? → parou?
// claude---(sim-impulsos) as fases separadas deixam os contatos de vários corpos no mesmo laço

import { v, add, scale, dot, UP } from '../core/vec3.ts';
import { fromTo, rotate, mul, fromAxisAngle } from '../core/quat.ts';
import { criarPrng } from '../core/prng.ts';
import type { Prng } from '../core/prng.ts';
import { hashNumeros } from '../core/hash.ts';
import type { BeySpec } from './bey-spec.ts';
import type { Chao } from './chao.ts';
import type { Comando, Fato, LaunchParams } from './comandos.ts';
import type { Arena } from './arena.ts';
import { foraDaArena, saidaNoAngulo } from './arena.ts';
import type { TabelaMateriais } from './materiais.ts';
import { tabelaUniforme, parDe } from './materiais.ts';
import type { ContatoImpulso } from './impulsos.ts';
import { corrigirPosicoes, resolverContatos } from './impulsos.ts';
import { criarCorpo, eixo, giro, inercia } from './corpo.ts';
import type { Corpo } from './corpo.ts';
import { aplicarArrasto, contatoDaPonta, contatoDoContorno } from './contato-chao.ts';
import { fluxoLivre } from './fluxo-livre.ts';
import { contatoRodaChao } from './contato-roda-chao.ts';
import type { ContatoRoda } from './contato-roda-chao.ts';
import { contatoEntreBeys } from './contato-beys.ts';
import type { Material } from './bey-spec.ts';
// claude---(fatos-contato)
import { aplicarImpulsoDoComando, validarImpulso } from './comando-impulso.ts';
import { fatosDeContato, materialDaPonta, validarFatosContato } from './fatos-contato.ts';
import type { FatosContato, RotuloContato } from './fatos-contato.ts';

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
  // claude---(fatos-contato) ausente: sem o fato 'contato'
  readonly fatosContato?: FatosContato;
}

export interface OpcoesMundo {
  readonly chao: Chao;
  readonly beys: readonly BeySpec[];
  readonly semente: number;
  /** padrão: sem atrito e sem quique */
  readonly materiais?: TabelaMateriais;
  readonly arena?: Arena;
  // claude---(fatos-contato) só saída: não muda o estado nem o hash. Desligado por padrão
  readonly fatosContato?: FatosContato;
}

export function criarMundo(opcoes: OpcoesMundo): Mundo {
  validarFatosContato(opcoes.fatosContato); // claude---(fatos-contato)
  return {
    tick: 0, corpos: opcoes.beys.map(criarCorpo), chao: opcoes.chao, fila: [], prng: criarPrng(opcoes.semente),
    materiais: opcoes.materiais ?? tabelaUniforme({ atrito: 0, restituicao: 0 }), arena: opcoes.arena ?? null,
    emContato: new Set(),
    ...(opcoes.fatosContato ? { fatosContato: opcoes.fatosContato } : {}), // claude---(fatos-contato)
  };
}

export function enfileirar(m: Mundo, c: Comando): void {
  if (c.tick < m.tick) throw new Error(`comando para o tick ${c.tick}, mas o mundo já está no ${m.tick}`);
  if (!m.corpos[c.corpo]) throw new Error(`comando para o corpo ${c.corpo}, que não existe`);
  if (c.tipo === 'impulso') validarImpulso(c); // claude---(fatos-contato)
  m.fila.push(c);
}

function lancar(m: Mundo, c: Corpo, p: LaunchParams): void {
  const d = v(Math.cos(p.direcao), 0, Math.sin(p.direcao));
  const u = add(scale(d, Math.sin(p.inclinacao)), scale(UP, Math.cos(p.inclinacao)));
  const fundo = v(p.x, m.chao.altura(p.x, p.z) + p.alturaQueda, p.z);
  // claude---(fase-lancamento) a fase gira a roda em torno do próprio eixo antes de inclinar
  c.q = p.fase ? mul(fromTo(UP, u), fromAxisAngle(UP, p.fase)) : fromTo(UP, u);
  c.p = add(fundo, scale(u, c.spec.l));
  c.v = scale(d, p.velocidade);
  // giro direito (sentido +1) é horário visto de cima: ω aponta para baixo do eixo
  c.L = inercia(c, scale(u, -c.spec.sentido * p.omega));
  c.ativo = true;
  c.contato = null;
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
    lancar(m, m.corpos[cmd.corpo] as Corpo, cmd.params);
    fatos.push({ tick: m.tick, tipo: 'lancou', corpo: cmd.corpo });
  }
  const ativos = m.corpos.filter((c) => c.ativo);
  for (const c of ativos) c.v = v(c.v.x, c.v.y - GRAVIDADE * DT, c.v.z);

  // contatos de todos os corpos: a ponta primeiro (com um corpo só, a ordem do 1A)
  const contatos: ContatoImpulso[] = [];
  const indicePonta = new Map<Corpo, number>();
  const rodas = new Map<Corpo, ContatoRoda | null>();
  // claude---(fatos-contato) rótulos no índice dos contatos, só no tick em que o fato sai
  const emitir = m.fatosContato !== undefined && m.tick % m.fatosContato.cada === 0;
  const rotulos: RotuloContato[] = [];
  for (const c of ativos) {
    const ponta = contatoDaPonta(c, m.chao);
    if (ponta) {
      indicePonta.set(c, contatos.push(ponta) - 1);
      if (emitir) rotulos[contatos.length - 1] = { par: 'ponta-chao', materiais: [materialDaPonta(c), 'plastico'] };
    }
    const roda = contatoRodaChao(c, m.chao);
    rodas.set(c, roda);
    // claude---(arena-contato) sem arena (testes), o par do material com plástico
    if (roda) contatos.push(contatoDoContorno(c, roda, m.arena?.contato[roda.material] ?? parDe(m.materiais, roda.material, 'plastico')));
    if (roda && emitir) rotulos[contatos.length - 1] = { par: 'roda-chao', materiais: [roda.material, 'plastico'] }; // claude---(fatos-contato)
  }
  // claude---(sim-beys) bey × bey, depois dos contatos com o chão
  const n = m.corpos.length;
  const pares: { chave: number; i: number; j: number; indice: number; materiais: readonly [Material, Material] }[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = m.corpos[i] as Corpo, b = m.corpos[j] as Corpo;
      if (!a.ativo || !b.ativo) continue;
      const k = contatoEntreBeys(a, b, m.materiais, DT);
      if (k) pares.push({ chave: i * n + j, i, j, indice: contatos.push(k.contato) - 1, materiais: k.materiais });
      if (k && emitir) rotulos[contatos.length - 1] = { par: 'bey-bey', materiais: k.materiais }; // claude---(fatos-contato)
    }
  }
  const impulsos = resolverContatos(contatos, DT);
  const agora = new Set<number>();
  for (const p of pares) {
    const jn = impulsos[p.indice] as number;
    if (jn <= 0) continue;
    agora.add(p.chave);
    if (!m.emContato.has(p.chave)) fatos.push({ tick: m.tick, tipo: 'choque', a: p.i, b: p.j, impulso: jn, materiais: p.materiais });
  }
  m.emContato = agora;
  // claude---(fatos-contato) o único ponto de extração: depois do solver, antes de integrar
  if (emitir) fatos.push(...fatosDeContato(m.tick, contatos, impulsos, rotulos, m.corpos, DT));

  m.corpos.forEach((c, i) => {
    if (!c.ativo) return;
    const ip = indicePonta.get(c);
    const kp = ip === undefined ? null : (contatos[ip] as ContatoImpulso);
    c.contato = kp ? { ponto: kp.ponto, normal: kp.normal, N: (impulsos[ip as number] as number) / DT } : null;
    aplicarArrasto(c, DT);
    c.p = add(c.p, scale(c.v, DT));
    c.q = fluxoLivre(c.q, c.L, c.spec.I1, c.spec.I3, DT);
    if (m.arena && foraDaArena(m.arena, c.p.x, c.p.z)) {
      c.ativo = false;
      fatos.push({ tick: m.tick, tipo: 'saiu', corpo: i, saida: saidaNoAngulo(m.arena, Math.atan2(c.p.z, c.p.x)) });
      return;
    }
    const tombou = inclinacao(c) > INCLINACAO_TOMBO && rodas.get(c) != null;
    const motivo = Math.abs(giro(c)) < GIRO_MINIMO ? 'sem-giro' : tombou ? 'tombou' : null;
    if (motivo) {
      c.ativo = false;
      fatos.push({ tick: m.tick, tipo: 'parou', corpo: i, motivo });
    }
  });
  corrigirPosicoes(contatos);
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
  return hashNumeros(numeros);
}

/** Ângulo do eixo com a vertical, rad. */
export const inclinacao = (c: Corpo): number => {
  const cosseno = Math.max(-1, Math.min(1, dot(eixo(c), UP)));
  return Math.acos(cosseno);
};

/** Ponto mais baixo do fundo da ponta no mundo (para trilhas). */
export const fundoDaPonta = (c: Corpo) => add(c.p, rotate(c.q, v(0, -c.spec.l, 0)));

