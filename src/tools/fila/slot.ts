// claude---(slot-teste)
// Trava de slot de teste: no máximo 2 processos de tsc/vitest/pacote por vez na máquina (16 GB não aguentam mais; 7 agentes + o portão a travaram).
// Dois cadeados, .slot-teste-1 e .slot-teste-2, ao lado do .fila-medicao (mesma raiz, ver medir.ts), sobre o tentar()/soltar() de fila.ts:
// - `portao --rapido` e `testar` pegam 1 slot; o portão normal, o --tudo e o app:pacote pegam os 2 e o cadeado da medição (a pausa geral automática);
// - antes de pegar, RAM livre (os.freemem) ≥ 3000 MB para 1 slot e ≥ 6000 MB para os 2; senão espera;
// - teto de espera de 30 min: reprova e sai (não roda mesmo assim); dono morto libera o slot; cadeado sem dono.json velho (2 h) também (fila.ts).
// Ordem de aquisição de quem quer os 2 (sem deadlock): medição, slot 2, slot 1 (o --rapido tenta o 1 e depois o 2). Ele segura o que já pegou enquanto espera
// o resto, e por isso nenhum --rapido que chega depois passa à frente dele.
import { execFileSync } from 'node:child_process';
import { freemem } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { soltar, tentar } from './fila.ts';
import type { Dono } from './fila.ts';

export type ModoDeTeste = 'rapido' | 'testar' | 'normal' | 'tudo' | 'pacote';
export const TOTAL_SLOTS = 2;
export const RAM_MIN_MB = { 1: 3000, 2: 6000 } as const;
export const TETO_PADRAO_MIN = 30;

export const slotsDoModo = (m: ModoDeTeste): 1 | 2 => (m === 'rapido' || m === 'testar' ? 1 : 2);
export const pegaMedicao = (m: ModoDeTeste): boolean => slotsDoModo(m) === 2;
export const ramMinimaMB = (slots: 1 | 2): number => RAM_MIN_MB[slots];
/** Valor que não é número (os.freemem quebrado) não basta: espera em vez de rodar às cegas. */
export const ramBasta = (livreMB: number, slots: 1 | 2): boolean => Number.isFinite(livreMB) && livreMB >= ramMinimaMB(slots);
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
  /** quantos slots há (2); os testes usam 1 */
  readonly nSlots?: number;
}
export interface Posse { readonly cadeados: readonly string[]; liberar(): void }
export type Resultado = { readonly ok: true; readonly posse: Posse } | { readonly ok: false; readonly motivo: string };

const quem = (d: Dono): string => `${d.oque} (pid ${d.pid}, ${d.onde}, desde ${d.desde})`;
const MB = 1024 * 1024;

export async function pegarSlots(p: Pedido): Promise<Resultado> {
  const slots = slotsDoModo(p.modo), nSlots = p.nSlots ?? TOTAL_SLOTS, teto = p.tetoMs ?? TETO_PADRAO_MIN * 60_000, intervalo = p.intervaloMs ?? 5000;
  const ram = p.ramLivreMB ?? ((): number => freemem() / MB);
  const pool = caminhosDosSlots(p.raiz, nSlots);
  const todos = slots === 2 ? [...(pegaMedicao(p.modo) ? [cadeadoDaMedicao(p.raiz)] : []), ...[...pool].reverse()] : [];
  const meus: string[] = [];
  const liberar = (): void => { for (const c of [...meus].reverse()) soltar(c, p.dono.pid); meus.length = 0; };

  /** null = pegou tudo o que o modo pede; senão, quem está no caminho. */
  const tentarPegar = (): string | null => {
    if (slots === 2) {
      for (const c of todos.filter((x) => !meus.includes(x))) {
        const d = tentar(c, p.dono);
        if (d) return `esperando ${c.split(/[\\/]/).pop()}: ${quem(d)}`;
        meus.push(c);
      }
      return null;
    }
    const ocupados: string[] = [];
    for (const c of pool) {
      const d = tentar(c, p.dono);
      if (!d) { meus.push(c); return null; }
      ocupados.push(quem(d));
    }
    return `todos os ${nSlots} slots de teste ocupados: ${ocupados.join('; ')}`;
  };

  const inicio = Date.now();
  let ultimo = '', ultimoEm = 0, motivo = '';
  for (;;) {
    const livre = ram();
    motivo = ramBasta(livre, slots) ? (tentarPegar() ?? '') : `RAM livre ${Math.round(livre)} MB, o modo ${p.modo} pede ${ramMinimaMB(slots)} MB`;
    if (motivo === '') return { ok: true, posse: { cadeados: [...meus], liberar } };
    const agora = Date.now();
    if (tetoVencido(agora - inicio, teto)) {
      liberar();
      return { ok: false, motivo: `teto de ${Math.round(teto / 60_000 * 10) / 10} min vencido: ${motivo}; nada foi rodado` };
    }
    if (motivo !== ultimo || agora - ultimoEm >= 60_000) { p.avisar?.(motivo); ultimo = motivo; ultimoEm = agora; }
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
 * O que os comandos (testar, portao, app:pacote) chamam: espera o slot, e se o teto vencer, avisa e sai com 3 sem rodar nada.
 * Variáveis, para teste e prova (não para pular a trava): BEY_FILA (a raiz dos cadeados), BEY_SLOT_RAM_MB (a RAM livre fingida), BEY_SLOT_TETO_MIN.
 */
export async function pegarOuSair(modo: ModoDeTeste, oque: string): Promise<Posse> {
  const fixa = process.env.BEY_SLOT_RAM_MB === undefined ? NaN : Number(process.env.BEY_SLOT_RAM_MB);
  const teto = process.env.BEY_SLOT_TETO_MIN === undefined ? NaN : Number(process.env.BEY_SLOT_TETO_MIN);
  const dono: Dono = { pid: process.pid, onde: process.cwd(), oque, desde: new Date().toISOString() };
  const r = await pegarSlots({
    raiz: raizDosCadeados(), modo, dono, avisar: (m) => console.log(`[slot] ${m}`),
    ...(Number.isFinite(fixa) ? { ramLivreMB: () => fixa } : {}), ...(Number.isFinite(teto) ? { tetoMs: teto * 60_000 } : {}),
  });
  if (!r.ok) { console.error(`[slot] ${r.motivo}`); process.exit(3); }
  liberarAoSair(r.posse);
  console.log(`[slot] pegou ${r.posse.cadeados.map((c) => c.split(/[\\/]/).pop()).join(' + ')} para ${oque}`);
  return r.posse;
}
