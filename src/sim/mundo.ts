// claude---(sim-mundo)
// O mundo da simulação e o passo fixo de 2 kHz. Ordem do passo:
// gravidade em todos → contatos de todos, resolvidos juntos (impulsos.ts) → para cada corpo: arrasto do
// ar → posição → rotação livre exata → saiu da arena? → parou? claude---(sim-impulsos) as fases separadas deixam os contatos de vários corpos no mesmo laço
import { v, add, scale, dot, UP } from '../core/vec3.ts';
import { acos } from '../core/trig/index.ts'; // claude---(troca-trig) trig própria
import { rotate } from '../core/quat.ts';
import { criarPrng } from '../core/prng.ts';
import type { Prng } from '../core/prng.ts';
import { hashNumeros } from '../core/hash.ts';
import type { BeySpec } from './bey-spec.ts';
import type { Chao } from './chao.ts';
import type { Comando, Fato } from './comandos.ts';
import type { Arena } from './arena.ts';
import type { TabelaMateriais } from './materiais.ts';
import { tabelaUniforme } from './materiais.ts';
import type { ContatoImpulso } from './impulsos.ts';
import { corrigirPosicoes, resolverContatos } from './impulsos.ts';
import { criarCorpo, eixo } from './corpo.ts';
import { fimDoCorpo } from './fim-corpo.ts'; // claude---(pos-rodada)
import { chaoComMesa, numerosPosRodada, type PosRodada } from './mesa.ts'; // claude---(pos-rodada)
import type { Corpo } from './corpo.ts';
import { aplicarArrasto } from './contato-chao.ts';
import { fluxoLivre } from './fluxo-livre.ts';
// claude---(manifold) a coleta dos contatos foi para contatos-passo.ts; manifold e warm start por flag
import { coletarContatos } from './contatos-passo.ts';
import type { ContatosDoPasso } from './contatos-passo.ts';
import { configContato } from './manifold.ts';
import type { ConfigContato } from './manifold.ts';
import { resolverManifold, numerosDoCache, type CacheContatos } from './warm-start.ts';
import type { Aquecimento } from './impulsos.ts';
import { novoDiagnostico, type DiagnosticoBloco } from './bloco.ts';
// claude---(fatos-contato)
import { validarImpulso } from './comando-impulso.ts';
import { aplicarComando } from './comandos-passo.ts'; // claude---(controles-manuais)
import { fatosDeContato, validarFatosContato } from './fatos-contato.ts';
import type { FatosContato } from './fatos-contato.ts';
// claude---(arcade-choque) regras arcade (só a batalha liga) e o lançamento fora do mundo
import { numerosArcade, regrasArcade, type RegrasArcade } from './arcade.ts';
import { firmarEixos } from './arcade-estabilidade.ts'; // claude---(arcade-feel)
import { aplicarDano, atrair, fotografar, ganchosDeGiro, fecharPrimeiroChoque, imaDoCentro, novoEstadoArcade, numerosEstadoArcade, type EstadoArcade } from './arcade-jogo.ts'; // claude---(arcade-regras)
import { prepararGolpes, validarGolpe } from './arcade-golpes.ts'; // claude---(controles-manuais)
import { extraObservado, type ObservadorGiro } from './observador-giro.ts'; // claude---(diag-fins)
import { numerosCrista, segurarNaCrista } from './crista-segura.ts'; // claude---(calibrar-pontas) claude---(hash-mesa-fila)
import { comandosDoTick, entrarNaFila } from './fila-comandos.ts'; // claude---(hash-mesa-fila)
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
  readonly estadoArcade: EstadoArcade; // claude---(arcade-regras) 1º choque, giro de lançamento, dano da sequência (arcade-jogo.ts)
  readonly posRodada: PosRodada | null; // claude---(pos-rodada) null = quem sai congela; com ela, a mesa e quem saiu (fora) entram no hash
  readonly fora: Map<number, number>; // claude---(pos-rodada) corpo → tick da saída
  observador?: ObservadorGiro; // claude---(diag-fins) só lê (observador-giro.ts); nulo por padrão, fora do hash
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
  readonly posRodada?: PosRodada; // claude---(pos-rodada) padrão: sem (só a batalha liga, mesa.ts)
}

export function criarMundo(opcoes: OpcoesMundo): Mundo {
  validarFatosContato(opcoes.fatosContato); // claude---(fatos-contato)
  const dt = opcoes.dt ?? DT; if (!(dt > 0 && dt <= 1 / 500)) throw new Error(`dt ${dt}: tem de estar em (0, 1/500] s`); // claude---(passo-configuravel)
  return {
    tick: 0, dt, corpos: opcoes.beys.map(criarCorpo), fila: [], prng: criarPrng(opcoes.semente),
    chao: opcoes.posRodada ? chaoComMesa(opcoes.chao, opcoes.posRodada.mesa) : opcoes.chao, posRodada: opcoes.posRodada ?? null, fora: new Map(), // claude---(pos-rodada)
    materiais: opcoes.materiais ?? tabelaUniforme({ atrito: 0, restituicao: 0 }), arena: opcoes.arena ?? null,
    emContato: new Set(), contato: configContato(opcoes.contato), arcade: regrasArcade(opcoes.arcade), estadoArcade: novoEstadoArcade(opcoes.beys.length), // claude---(arcade-choque) claude---(arcade-regras)
    cacheContatos: new Map(), ultimoPasso: null, diagnostico: novoDiagnostico(), // claude---(manifold)
    ...(opcoes.fatosContato ? { fatosContato: opcoes.fatosContato } : {}), // claude---(fatos-contato)
  };
}

export function enfileirar(m: Mundo, c: Comando): void {
  if (c.tick < m.tick) throw new Error(`comando para o tick ${c.tick}, mas o mundo já está no ${m.tick}`);
  if (!m.corpos[c.corpo]) throw new Error(`comando para o corpo ${c.corpo}, que não existe`);
  if (c.tipo === 'impulso') validarImpulso(c); // claude---(fatos-contato)
  if (c.tipo === 'golpe') validarGolpe(c, m.arcade); // claude---(controles-manuais)
  entrarNaFila(m.fila, c); // claude---(hash-mesa-fila)
}

// claude---(sim-roda-chao) tombou = inclinado demais com o contorno no chão
/** acima disso (rad), com o contorno encostando no chão, o bey é dado como tombado */
export const INCLINACAO_TOMBO = (60 * Math.PI) / 180;

/** Avança um tick e devolve os fatos dele. */
export function passo(m: Mundo): Fato[] {
  const fatos: Fato[] = [];
  for (const cmd of comandosDoTick(m.fila, m.tick)) aplicarComando(m, cmd, fatos); // claude---(controles-manuais) comandos-passo.ts (impulso, golpe, lancar) claude---(hash-mesa-fila) índice por tick
  const ativos = m.corpos.filter((c) => c.ativo);
  for (const c of ativos) c.v = v(c.v.x, c.v.y - GRAVIDADE * m.dt, c.v.z);
  atrair(m.corpos, m.arcade, m.fora, m.dt); imaDoCentro(m.corpos, m.arcade, m.arena, m.fora, m.dt); segurarNaCrista(m.corpos, m.arena?.cristaSegura, m.fora, m.dt); // claude---(arcade-regras) sem atração, nada; claude---(ima-centro) sem ímã, nada; claude---(calibrar-pontas) sem a crista que segura, nada
  prepararGolpes(m.estadoArcade.golpes, m.corpos, m.tick); fotografar(m.arcade, m.corpos, m.estadoArcade.instantaneo); // claude---(controles-manuais) sem golpe, nada claude---(balanceamento-v3) o v e o L de antes do solver (sem o equilíbrio, nada)
  // contatos de todos os corpos: a ponta primeiro (com um corpo só, a ordem do 1A)
  // claude---(manifold) coleta em contatos-passo.ts; com warm start, os grupos começam do impulso guardado
  // claude---(fatos-contato) rótulos no índice dos contatos, só no tick em que o fato sai
  const emitir = m.fatosContato !== undefined && m.tick % m.fatosContato.cada === 0;
  const coleta = coletarContatos(m, ativos, m.dt, emitir); m.observador?.pre(m, coleta); // claude---(diag-fins)
  const { contatos, indicePonta } = coleta;
  // claude---(arcade-choque) só com as regras: o impulso pedido sem teto (VFX) e a devolução do giro (ponta, pancada)
  const livres = m.arcade.forcaChoque === null ? undefined : ([] as number[]);
  const extra = extraObservado(m.observador, m.corpos, { ...(livres ? { livres } : {}), ...ganchosDeGiro(m.arcade, m.corpos, m.estadoArcade.golpes, m.tick) }); // claude---(diag-fins) claude---(arcade-regras) m.corpos: a perda da ponta por corpo claude---(controles-manuais) golpes
  let impulsos: number[], aquecimento: readonly (Aquecimento | null)[] = [];
  if (m.contato.manifold || m.contato.warmStart) ({ impulsos, cache: m.cacheContatos, aquecimento } = resolverManifold(contatos, coleta.grupos, m.cacheContatos, m.contato, m.dt, m.diagnostico, extra));
  else impulsos = resolverContatos(contatos, m.dt, extra);
  m.ultimoPasso = { coleta, impulsos, aquecimento }; m.observador?.etapa('contatos', m); // claude---(diag-fins)
  const agora = new Set<number>();
  for (const p of coleta.pares) {
    // o impulso do par é a soma dos pontos; os materiais, os do ponto que mais empurrou
    let jn = 0, dominante = p.inicio, livre = 0;
    for (let k = p.inicio; k < p.fim; k++) {
      jn += impulsos[k] as number;
      if (livres) livre += livres[k] as number; // claude---(arcade-choque)
      if ((impulsos[k] as number) > (impulsos[dominante] as number)) dominante = k;
    }
    if (jn <= 0) continue;
    agora.add(p.chave);
    if (!m.emContato.has(p.chave)) fatos.push({ tick: m.tick, tipo: 'choque', a: p.i, b: p.j, impulso: jn, ...(livres ? { impulsoLivre: livre } : {}), materiais: p.materiais[dominante - p.inicio]! });
  }
  fecharPrimeiroChoque(m.estadoArcade, m.arcade, m.emContato, agora); m.emContato = agora; // claude---(teto-primeiro-choque) sem o toggle, nada
  aplicarDano(m.corpos, m.arcade, m.estadoArcade, coleta.pares, impulsos, m.tick, m.dt); m.observador?.etapa('dano', m); // claude---(diag-fins) // claude---(arcade-regras) sem dano, nada
  // claude---(fatos-contato) o único ponto de extração: depois do solver, antes de integrar (um fato por ponto ativo)
  if (emitir) fatos.push(...fatosDeContato(m.tick, contatos, impulsos, coleta.rotulos, m.corpos, m.dt));

  const cenaFim = { tick: m.tick, arena: m.arena, inclinacao, inclinacaoTombo: INCLINACAO_TOMBO, giroMinimo: GIRO_MINIMO, dt: m.dt, posRodada: m.posRodada, fora: m.fora }; // claude---(pos-rodada)
  m.corpos.forEach((c, i) => {
    if (!c.ativo) return;
    const ip = indicePonta.get(c);
    const kp = ip === undefined ? null : (contatos[ip] as ContatoImpulso);
    c.contato = kp ? { ponto: kp.ponto, normal: kp.normal, N: (impulsos[ip as number] as number) / m.dt } : null;
    aplicarArrasto(c, m.dt);
    c.p = add(c.p, scale(c.v, m.dt));
    c.q = fluxoLivre(c.q, c.L, c.spec.I1, c.spec.I3, m.dt);
    fimDoCorpo(cenaFim, c, i, coleta.tocaRoda, fatos); // claude---(pos-rodada) fim-corpo.ts
  });
  firmarEixos(m.corpos, m.arcade, m.dt); m.observador?.etapa('fim', m); // claude---(diag-fins) // claude---(arcade-feel) sem firmeza, nada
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
  numeros.push(...numerosArcade(m.arcade), ...numerosEstadoArcade(m.arcade, m.estadoArcade)); // claude---(arcade-choque) vazio sem regras; claude---(arcade-regras) o estado do dano
  numeros.push(...numerosPosRodada(m.posRodada, m.fora), ...numerosCrista(m.arena?.cristaSegura)); // claude---(pos-rodada) vazio sem a opção claude---(hash-mesa-fila) idem a crista
  return hashNumeros(numeros);
}

/** Ângulo do eixo com a vertical, rad. */
export const inclinacao = (c: Corpo): number => {
  const cosseno = Math.max(-1, Math.min(1, dot(eixo(c), UP)));
  return acos(cosseno); // claude---(troca-trig)
};

/** Ponto mais baixo do fundo da ponta no mundo (para trilhas). */
export const fundoDaPonta = (c: Corpo) => add(c.p, rotate(c.q, v(0, -c.spec.l, 0)));
