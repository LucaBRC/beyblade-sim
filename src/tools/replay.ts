// claude---(ferramenta-replay)
// Um replay guarda só o que entra no sim (beys, estádio, semente, comandos) e os hashes de saída.
// Roda igual no Node e no navegador (a página de determinismo do navegador vem no 1B).

import type { Dados } from '../content/carregar.ts';
import { compilarBey } from '../content/compilar-bey.ts';
import { compilarEstadio } from '../content/compilar-estadio.ts';
import { compilarArena } from '../content/compilar-arena.ts';
import { compilarMateriais } from '../content/compilar-materiais.ts';
import { criarChaoGrade } from '../sim/chao-grade.ts';
import type { Comando } from '../sim/comandos.ts';
import { enfileirar, hashMundo, passo } from '../sim/mundo.ts';
import { criarMundoDeJogo, type MundoDeJogo } from '../regras/mundo.ts'; // claude---(a2-ganchos) o mundo com as regras de jogo registradas
import type { BeySpec } from '../sim/bey-spec.ts'; // claude---(replay-tela)
import type { ConfigContato } from '../sim/manifold.ts'; // claude---(replay-tela)
import type { Mesa } from '../sim/arena.ts'; // claude---(replay-tela)
import type { OpcoesMundo } from '../sim/mundo.ts'; // claude---(replay-visao)
import { criarChaoLab } from '../sim/chao-lab.ts'; // claude---(arena-lab)
import type { LaboratorioCompilado } from '../content/compilar-lab.ts';
import { comArcade, type ArcadeDaBatalha } from '../content/compilar-arcade.ts'; // claude---(arcade-regras)
import { soleiraMm } from '../content/soleira.ts'; // claude---(soleira-ajuste)
import { montarBey } from '../content/oficina-combo.ts'; // claude---(oficina-tela)
import type { PecasDoCombo } from '../content/oficina-encaixe.ts'; // claude---(oficina-tela)

export const HASH_A_CADA = 1000;

export interface Replay {
  readonly beys: readonly string[];
  /** claude---(sistema-4d) o modo de cada bey (no índice de `beys`; null ou ausente = o padrão). Ausente: os replays de antes */
  readonly modos?: readonly (string | null)[];
  readonly estadio: string;
  readonly semente: number;
  readonly comandos: readonly Comando[];
  readonly ticks: number;
  /** claude---(arena-lab) estádio de laboratório: os parâmetros já resolvidos (chão, parede e arena) vão no replay,
   * que então não depende do arquivo de dados nem dos sliders da visão. Ausente: o estádio é `estadio` em grade */
  readonly lab?: LaboratorioCompilado;
  /** claude---(arcade-regras) o modo Arcade da partida, com todos os números já resolvidos: as regras (com os atributos
   * efetivos de cada corpo, já com o ajuste do dono), a escala do ar e a velocidade. Ausente = a física pura (os replays de antes) */
  readonly arcade?: ArcadeDaBatalha;
  /** claude---(soleira-ajuste) soleira dos bolsos (mm) de estádio em grade com o ajuste (o arena). Ausente = a assada no mapa
   * (5 mm, os replays de antes); o tuning salvo não vale no replay. Só se grava quando ≠ assada (`soleiraDoReplay`) */
  readonly soleira?: number;
  /** claude---(oficina-tela) combo da oficina (no índice de `beys`; null ou ausente = o bey de fábrica `beys[i]`): as peças vão
   * no replay, que então não depende do arquivo de combos salvos. Ausente: os replays de antes */
  readonly combos?: readonly (PecasDoCombo | null)[];
  // claude---(replay-tela) Os campos abaixo só existem no replay gravado da tela (`versao: 2`, src/tools/visao/rodada-replay.ts): tudo o
  // que a rodada da tela resolveu (preset, painel F, sliders, perfil, ajustes salvos, oficina) vai aqui, e o replay não depende de UI
  // nem de data/. Ausentes nos replays de antes, que rodam como sempre (a mesa desligada, o contato do padrão, o dt de 2 kHz).
  readonly versao?: number;
  /** as specs efetivas dos dois lados (já com o ar do Arcade, o modo e o combo): valem no lugar de compilar `beys` */
  readonly specs?: readonly BeySpec[];
  /** o tuning completo da rodada (de disco + perfil + painel + salvos): o estádio e os materiais compilam com ele, não com o de data/ */
  readonly tuning?: Readonly<Record<string, number>>;
  /** a mesa em volta do estádio (pós-rodada: `saiu` e o bey que continua ativo); ausente = sem mesa */
  readonly mesa?: Mesa;
  /** claude---(hash-mesa-fila) a crista que segura (regra de jogo) estava ligada na batalha: o replay compila a Arena com ela; ausente = sem */
  readonly cristaSegura?: true;
  /** a ConfigContato inteira do mundo; ausente = a do padrão */
  readonly contato?: ConfigContato;
  /** passo do mundo, s; ausente = DT (2 kHz) */
  readonly dt?: number;
  /** hash do mundo a cada HASH_A_CADA ticks e no último */
  readonly hashes: readonly { readonly tick: number; readonly hash: string }[];
}

/** claude---(oficina-tela) Os dados para compilar o lado `i`: com combo, uma cópia rasa com o bey montado pelas peças (id = `beys[i]`); sem, os mesmos. */
function dadosDoLado(r: Omit<Replay, 'hashes'>, i: number, dados: Dados): Dados {
  const pecas = r.combos?.[i];
  if (!pecas) return dados;
  const m = montarBey(dados, pecas, { id: r.beys[i]! });
  if ('erro' in m) throw new Error(`replay: combo do lado ${i} não monta: ${m.erro}`);
  return { ...dados, beys: new Map(dados.beys).set(m.bey.id, m.bey) };
}

/** claude---(replay-visao) O mundo do replay, com os comandos já na fila (cada um entra no tick dele): a mesma montagem
 * para `rodarReplay` (Node) e a visão (navegador). `fatosContato` é só saída (não muda o estado nem o hash). */
export function montarMundoDoReplay(
  r: Omit<Replay, 'hashes'>, dados: Dados, contato?: OpcoesMundo['contato'], fatosContato?: OpcoesMundo['fatosContato'],
): MundoDeJogo { // claude---(a2-ganchos)
  const base = r.tuning ? { ...dados, tuning: { ...r.tuning } } : dados; // claude---(replay-tela) o tuning da rodada gravada, não o de data/
  const d = dadosDoReplay(r, base); // claude---(soleira-ajuste) a soleira do replay, nunca a do tuning salvo
  const mundo = criarMundoDeJogo({
    chao: r.lab ? criarChaoLab(r.lab.parametros) : criarChaoGrade(compilarEstadio(r.estadio, d)), // claude---(arena-lab)
    // claude---(sistema-4d) o modo escolhido; claude---(arcade-regras) o ar do arcade claude---(oficina-tela) o combo
    beys: r.specs ? [...r.specs] : r.beys.map(
      (id, i) => { const s = compilarBey(id, dadosDoLado(r, i, d), r.modos?.[i] ?? undefined); return r.arcade ? comArcade(s, r.arcade, i) : s; }
    ),
    semente: r.semente,
    // claude---(replay-1b) a física completa: pares de materiais e arena (saídas, raio de fora)
    materiais: compilarMateriais(base), // claude---(replay-tela)
    arena: r.lab ? r.lab.arena : compilarArena(r.estadio, d, { cristaSegura: r.cristaSegura === true }), // claude---(soleira-ajuste) claude---(hash-mesa-fila)
    ...((contato ?? r.contato) ? { contato: (contato ?? r.contato)! } : {}), // claude---(manifold) claude---(replay-tela) o contato explícito ganha do gravado
    ...(r.dt !== undefined ? { dt: r.dt } : {}), ...(r.mesa ? { posRodada: { mesa: r.mesa } } : {}), // claude---(replay-tela)
    ...(r.arcade ? { arcade: r.arcade.regras } : {}), // claude---(arcade-regras) as regras entram no hashMundo (numerosArcade)
    ...(fatosContato ? { fatosContato } : {}), // claude---(replay-visao)
  });
  for (const c of r.comandos) enfileirar(mundo, c);
  return mundo;
}

/** claude---(soleira-ajuste) `dados` com a soleira do replay (ou a assada, sem o campo) no tuning; igual sem o ajuste. */
export function dadosDoReplay(r: Pick<Replay, 'estadio' | 'lab' | 'soleira'>, dados: Dados): Dados {
  const e = r.lab ? undefined : dados.estadios.get(r.estadio);
  const assada = e?.soleira ? dados.alturas.get(e.alturas)?.soleira?.assadaMm : undefined;
  if (assada === undefined) return dados;
  return { ...dados, tuning: { ...dados.tuning, [`estadios.${r.estadio}.soleira`]: (r.soleira ?? assada) / 1000 } };
}

/** claude---(soleira-ajuste) Para quem grava replay: `{ soleira }` (mm) só quando a efetiva difere da assada; senão `{}`. */
export function soleiraDoReplay(estadio: string, dados: Dados): { soleira?: number } {
  const e = dados.estadios.get(estadio), g = e && dados.alturas.get(e.alturas);
  const mm = e && g ? soleiraMm(estadio, e, g, dados.tuning) : null;
  return mm === null || mm === g!.soleira!.assadaMm ? {} : { soleira: mm };
}

/** Roda o replay e devolve os hashes (no mesmo formato de Replay.hashes).
 * claude---(manifold) `contato`: manifold e warm start (padrão do mundo: ligados). */
export function rodarReplay(r: Omit<Replay, 'hashes'>, dados: Dados, contato?: OpcoesMundo['contato']): { tick: number; hash: string }[] {
  const mundo = montarMundoDoReplay(r, dados, contato); // claude---(replay-visao)
  const hashes: { tick: number; hash: string }[] = [];
  while (mundo.tick < r.ticks) {
    passo(mundo);
    if (mundo.tick % HASH_A_CADA === 0 || mundo.tick === r.ticks) hashes.push({ tick: mundo.tick, hash: hashMundo(mundo) });
  }
  return hashes;
}

/** Primeiro tick em que os hashes divergem, ou null se batem. */
export function primeiraDivergencia(
  esperado: Replay['hashes'],
  obtido: Replay['hashes'],
): { tick: number; esperado: string; obtido: string } | null {
  for (let i = 0; i < Math.max(esperado.length, obtido.length); i++) {
    const e = esperado[i], o = obtido[i];
    if (!e || !o || e.tick !== o.tick || e.hash !== o.hash) {
      return { tick: (e ?? o)!.tick, esperado: e?.hash ?? '—', obtido: o?.hash ?? '—' };
    }
  }
  return null;
}
