// claude---(slot-teste)
// Trava de slot de teste: no máximo 2 processos de tsc/vitest/pacote por vez na máquina (16 GB não aguentam mais; 7 agentes + o portão a travaram).
// Dois cadeados, .slot-teste-1 e .slot-teste-2, ao lado do .fila-medicao (mesma raiz, ver medir.ts), sobre o tentar()/soltar() de fila.ts:
// - `portao --rapido` e `testar` pegam 1 slot; o portão normal, o --tudo e o app:pacote pegam TODOS e o cadeado da medição (a pausa geral automática);
// - primeiro a exclusividade, depois a RAM, COM os cadeados na mão: quem espera a RAM segura o que já pegou. Conferir a RAM antes de pegar deixava o
//   portão sem a fila (cada --rapido que chegava entrava na frente e mantinha a RAM baixa: inanição). O piso é um só, 3000 MB livres, a carga do processo
//   (tsc + vitest), e não "o número de slots": quem tem todos os slots já parou os outros testes, e a RAM deles voltou;
// - teto de espera de 30 min (slot e RAM juntos): venceu, solta tudo e reprova (o comando sai com 3 sem rodar); dono morto libera o slot, e cadeado sem
//   dono.json velho (2 h) também (fila.ts);
// - quem tem todos os slots roda com 4 workers (WORKERS_COM_TODOS: com a exclusividade é seguro); os outros ficam com o padrão, 2.
// Ordem de aquisição de quem quer todos (sem deadlock): medição, depois os slots do último ao primeiro. Ele segura o que já pegou enquanto espera o resto,
// e por isso nenhum --rapido que chega depois passa à frente dele. O --rapido tenta do primeiro ao último e só segura um.
// Quem pega todos pega SEMPRE os SLOTS_MAX (3) cadeados, qualquer que seja o BEY_SLOTS do ambiente dele: senão um portão sem a variável deixaria um agente
// com BEY_SLOTS=3 segurar o slot 3 junto com ele, e a pausa geral deixaria de ser geral. O BEY_SLOTS (1 a 3, padrão 2, só o maestro o usa) decide só quantos
// slots o --rapido e o testar podem usar; valor inválido para o comando com erro, não vira o padrão calado. O .slot-teste-3 vazio não custa nada.
import { execFileSync } from 'node:child_process';
import { freemem } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { soltar, tentar } from './fila.ts';
import type { Dono } from './fila.ts';

export type ModoDeTeste = 'rapido' | 'testar' | 'normal' | 'tudo' | 'pacote';
/** Quantos slots o --rapido e o testar usam por padrão (BEY_SLOTS muda, de 1 a SLOTS_MAX). Quem pega todos pega SLOTS_MAX sempre. */
export const TOTAL_SLOTS = 2;
export const SLOTS_MAX = 3;
/** RAM livre mínima, MB, para qualquer modo, conferida depois de ter os cadeados. */
export const RAM_MIN_MB = 3000;
export const WORKERS_COM_TODOS = 4;
export const TETO_PADRAO_MIN = 30;

/** O total de slots a partir de BEY_SLOTS: ausente ou vazio = o padrão; fora de 1..SLOTS_MAX ou não inteiro é erro (um 4 digitado errado não vira 2 calado). */
export function totalDeSlots(valor: string | undefined): number {
  if (valor === undefined || valor === '') return TOTAL_SLOTS;
  const n = Number(valor);
  if (!/^[0-9]+$/.test(valor) || n < 1 || n > SLOTS_MAX) throw new Error(`BEY_SLOTS deve ser um inteiro de 1 a ${SLOTS_MAX} (veio '${valor}')`);
  return n;
}

export const pegaTodos = (m: ModoDeTeste): boolean => m === 'normal' || m === 'tudo' || m === 'pacote';
export const slotsDoModo = (m: ModoDeTeste): number => (pegaTodos(m) ? SLOTS_MAX : 1);
/** Quem tem todos os slots tem também o cadeado da medição (a pausa geral). */
export const pegaMedicao = (m: ModoDeTeste): boolean => pegaTodos(m);
/** Workers do vitest de quem tem todos os slots; null = o padrão do vite.config.ts (2). */
export const workersDoModo = (m: ModoDeTeste): number | null => (pegaTodos(m) ? WORKERS_COM_TODOS : null);
/** Valor que não é número (os.freemem quebrado) não basta: espera em vez de rodar às cegas. */
export const ramBasta = (livreMB: number): boolean => Number.isFinite(livreMB) && livreMB >= RAM_MIN_MB;
export const tetoVencido = (esperouMs: number, tetoMs: number): boolean => esperouMs >= tetoMs;
export const caminhosDosSlots = (raiz: string, n = TOTAL_SLOTS): string[] => Array.from({ length: n }, (_, i) => join(raiz, `.slot-teste-${i + 1}`));
export const cadeadoDaMedicao = (raiz: string): string => join(raiz, '.fila-medicao');

export interface Pedido {
  readonly raiz: string;
  readonly modo: ModoDeTeste;
  readonly dono: Dono;
  readonly tetoMs?: number;
  readonly intervaloMs?: number;
  /** a RAM livre em MB; os testes injetam o valor */
  readonly ramLivreMB?: () => number;
  readonly avisar?: (mensagem: string) => void;
  /** quantos slots o --rapido e o testar podem usar (padrão TOTAL_SLOTS; BEY_SLOTS); quem pega todos pega SLOTS_MAX, sempre */
  readonly nSlots?: number;
}
export interface Posse { readonly cadeados: readonly string[]; liberar(): void }
export type Resultado = { readonly ok: true; readonly posse: Posse } | { readonly ok: false; readonly motivo: string };

const quem = (d: Dono): string => `${d.oque} (pid ${d.pid}, ${d.onde}, desde ${d.desde})`;
const nomeDe = (c: string): string => c.split(/[\\/]/).pop() ?? c;
const MB = 1024 * 1024;

export async function pegarSlots(p: Pedido): Promise<Resultado> {
  const nSlots = p.nSlots ?? TOTAL_SLOTS, teto = p.tetoMs ?? TETO_PADRAO_MIN * 60_000, intervalo = p.intervaloMs ?? 5000;
  const ram = p.ramLivreMB ?? ((): number => freemem() / MB);
  const todos = pegaTodos(p.modo);
  const pool = caminhosDosSlots(p.raiz, nSlots);
  const ordem = todos ? [...(pegaMedicao(p.modo) ? [cadeadoDaMedicao(p.raiz)] : []), ...caminhosDosSlots(p.raiz, SLOTS_MAX).reverse()] : [];
  const meus: string[] = [];
  const liberar = (): void => { for (const c of [...meus].reverse()) soltar(c, p.dono.pid); meus.length = 0; };

  /** null = tem tudo o que o modo pede (segurando); senão, quem está no caminho. Chamado de novo a cada volta: o que já é meu fica. */
  const tentarPegar = (): string | null => {
    if (todos) {
      for (const c of ordem.filter((x) => !meus.includes(x))) {
        const d = tentar(c, p.dono);
        if (d) return `esperando ${nomeDe(c)}: ${quem(d)}`;
        meus.push(c);
      }
      return null;
    }
    if (meus.length > 0) return null;
    const ocupados: string[] = [];
    for (const c of pool) {
      const d = tentar(c, p.dono);
      if (!d) { meus.push(c); return null; }
      ocupados.push(quem(d));
    }
    return `todos os ${nSlots} slots de teste ocupados: ${ocupados.join('; ')}`;
  };

  const inicio = Date.now();
  let ultimaChave = '', ultimoEm = 0;
  for (;;) {
    let chave: string, motivo: string;
    const ocupado = tentarPegar();
    if (ocupado === null) {
      const livre = ram();
      if (ramBasta(livre)) return { ok: true, posse: { cadeados: [...meus], liberar } };
      // a chave não leva o número da RAM (muda a cada amostra): o aviso repete só quando muda o motivo, ou a cada minuto
      chave = 'ram';
      motivo = `RAM livre ${Math.round(livre)} MB, o modo ${p.modo} pede ${RAM_MIN_MB} MB; segurando ${meus.map(nomeDe).join(' + ')}`;
    } else {
      chave = motivo = ocupado;
    }
    const agora = Date.now();
    if (tetoVencido(agora - inicio, teto)) {
      liberar();
      return { ok: false, motivo: `teto de ${Math.round(teto / 60_000 * 10) / 10} min vencido: ${motivo}; nada foi rodado` };
    }
    if (chave !== ultimaChave || agora - ultimoEm >= 60_000) { p.avisar?.(motivo); ultimaChave = chave; ultimoEm = agora; }
    await new Promise((r) => setTimeout(r, intervalo));
  }
}

/** A raiz dos cadeados: ao lado do .fila-medicao (BEY_FILA, como no medir.ts) ou, sem a variável, no repositório principal (git-common-dir). */
export function raizDosCadeados(): string {
  if (process.env.BEY_FILA) return dirname(resolve(process.env.BEY_FILA));
  return dirname(resolve(execFileSync('git', ['rev-parse', '--git-common-dir'], { encoding: 'utf8' }).trim()));
}

/** Solta sozinho ao sair do processo (normal, process.exit, Ctrl+C, kill); dono morto também libera (fila.ts), mas assim é imediato. */
export function liberarAoSair(posse: Posse): void {
  process.on('exit', () => posse.liberar());
  for (const [sinal, codigo] of [['SIGINT', 130], ['SIGTERM', 143]] as const) process.on(sinal, () => process.exit(codigo));
}

/**
 * O que os comandos (testar, portao, app:pacote) chamam: espera o slot e a RAM, e se o teto vencer, avisa e sai com 3 sem rodar nada (solta tudo antes).
 * BEY_SLOTS inválido: avisa e sai com 2. Variáveis, para teste e prova (não para pular a trava): BEY_FILA (a raiz dos cadeados), BEY_SLOT_RAM_MB (a RAM
 * livre fingida), BEY_SLOT_TETO_MIN.
 */
export async function pegarOuSair(modo: ModoDeTeste, oque: string): Promise<Posse> {
  let nSlots: number;
  try { nSlots = totalDeSlots(process.env.BEY_SLOTS); } catch (e) { console.error(`[slot] ${(e as Error).message}`); process.exit(2); }
  const fixa = process.env.BEY_SLOT_RAM_MB === undefined ? NaN : Number(process.env.BEY_SLOT_RAM_MB);
  const teto = process.env.BEY_SLOT_TETO_MIN === undefined ? NaN : Number(process.env.BEY_SLOT_TETO_MIN);
  const dono: Dono = { pid: process.pid, onde: process.cwd(), oque, desde: new Date().toISOString() };
  const r = await pegarSlots({
    raiz: raizDosCadeados(), modo, dono, nSlots, avisar: (m) => console.log(`[slot] ${m}`),
    ...(Number.isFinite(fixa) ? { ramLivreMB: () => fixa } : {}), ...(Number.isFinite(teto) ? { tetoMs: teto * 60_000 } : {}),
  });
  if (!r.ok) { console.error(`[slot] ${r.motivo}`); process.exit(3); }
  liberarAoSair(r.posse);
  console.log(`[slot] pegou ${r.posse.cadeados.map(nomeDe).join(' + ')} para ${oque}`);
  return r.posse;
}
