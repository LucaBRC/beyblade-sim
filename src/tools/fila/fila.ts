// claude---(infra-agentes)
// Fila de medição entre worktrees: uma medida pesada (fidelidade, bench, calibração, oráculo) por vez
// na máquina. Com 9 agentes medindo junto, teste estourava o tempo e a fidelidade passava de 10 min.
// O cadeado é um diretório (mkdir é atômico), em D:\beyblade\sim\.fila-medicao (dirname do --git-common-dir, ou BEY_FILA),
// comum a todas as worktrees. Dono morto (pid que não existe mais) libera o cadeado.
// claude---(trilha-listar) só o comentário: dizia D:\beyblade\wt\.fila-medicao

import { mkdirSync, renameSync, rmSync, writeFileSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export interface Dono { readonly pid: number; readonly onde: string; readonly oque: string; readonly desde: string }

/** claude---(slot-teste) cadeado sem dono.json (o dono -1) mais velho que isto é liberado:
    um processo que morreu entre o mkdir e o dono.json não prende o cadeado para sempre. */
export const IDADE_MAX_ORFAO_MS = 2 * 3_600_000;

/** Puro: o cadeado sem dono.json já passou da idade máxima? Idade ilegível (NaN) não libera: na dúvida, o cadeado fica. */
export const orfaoVelho = (idadeMs: number, maximoMs: number): boolean => idadeMs >= maximoMs;

function idadeDoCadeado(cadeado: string, agora: number): number {
  try { return agora - statSync(cadeado).mtimeMs; } catch { return Number.NaN; }
}

export function vivo(pid: number): boolean {
  try { process.kill(pid, 0); return true; } catch (e) { return (e as NodeJS.ErrnoException).code === 'EPERM'; }
}

export function lerDono(cadeado: string): Dono | null {
  try { return JSON.parse(readFileSync(join(cadeado, 'dono.json'), 'utf8')) as Dono; } catch { return null; }
}

/**
 * claude---(slot-teste) Tira do caminho o cadeado de um dono morto (`esperado` = o pid dele; undefined = órfão sem dono.json velho). O rename é atômico: de
 * dois que chegam juntos só um leva o diretório; o outro falha e tenta de novo. Mas o rename não confere QUEM está no diretório: entre a leitura do dono morto
 * e o rename, um terceiro pode ter apagado e refeito o cadeado, e o rename levaria o novo. Por isso, depois de levar, confere o que levou e, se não era do
 * morto, devolve. Só sobra uma janela se, nesse intervalo, um quarto ainda criar o cadeado no mesmo caminho (aí o devolvido não volta: raro ao quadrado).
 * Devolve true se tirou (o caminho está livre), false se não havia o que tirar ou era de um dono vivo (devolvido).
 */
export function tirarDoCaminho(cadeado: string, esperado: number | undefined, maxOrfaoMs = IDADE_MAX_ORFAO_MS, agora = Date.now()): boolean {
  const levado = `${cadeado}.morto-${process.pid}-${Date.now()}`;
  try { renameSync(cadeado, levado); } catch { return false; } // outro já o tirou
  const levou = lerDono(levado);
  // era do morto, ou de outro dono morto; sem dono.json só se for órfão velho (um sem dono.json novo é cadeado em criação por outro)
  const eraDoMorto = levou
    ? levou.pid === esperado || !vivo(levou.pid)
    : esperado === undefined && orfaoVelho(idadeDoCadeado(levado, agora), maxOrfaoMs);
  if (!eraDoMorto) {
    try { renameSync(levado, cadeado); return false; } catch { /* o caminho já foi refeito por outro: não há como devolver */ }
  }
  rmSync(levado, { recursive: true, force: true });
  return eraDoMorto;
}

const dormir = (ms: number): void => { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); };

/** Escreve o dono.json; o diretório pode ter sido levado por um tirarDoCaminho um instante (ele devolve), então tenta de novo em vez de cair. */
function escreverDono(cadeado: string, dono: Dono): void {
  for (let i = 0; ; i++) {
    try { writeFileSync(join(cadeado, 'dono.json'), JSON.stringify(dono)); return; } catch (e) {
      if (i >= 9) throw e;
      dormir(20);
    }
  }
}

/**
 * Tenta pegar o cadeado uma vez. Devolve null se pegou, ou o dono atual (vivo) se não.
 * claude---(slot-teste) `maxOrfaoMs`: o cadeado sem dono.json mais velho que isto é liberado (`agora` só existe para o teste).
 */
export function tentar(cadeado: string, dono: Dono, maxOrfaoMs = IDADE_MAX_ORFAO_MS, agora = Date.now(), voltas = 8): Dono | null {
  try {
    mkdirSync(cadeado);
  } catch {
    const atual = lerDono(cadeado);
    if (atual && vivo(atual.pid)) return atual;
    // dono morto: tira. dono.json ainda não escrito: só tira depois da idade máxima (o chamador decide o resto pelo teto)
    if (!atual && !orfaoVelho(idadeDoCadeado(cadeado, agora), maxOrfaoMs)) return { pid: -1, onde: '?', oque: 'cadeado sem dono.json', desde: '?' };
    // um cadeado que não sai do caminho (rename recusado) não vira recursão sem fim: conta como ocupado e o chamador decide pelo teto
    if (voltas <= 0) return { pid: -1, onde: '?', oque: 'cadeado de dono morto que não sai do caminho', desde: '?' };
    tirarDoCaminho(cadeado, atual?.pid, maxOrfaoMs, agora);
    return tentar(cadeado, dono, maxOrfaoMs, agora, voltas - 1);
  }
  escreverDono(cadeado, dono);
  return null;
}

/** Só chamado nos cadeados que o próprio processo pegou. Sem dono.json (atual null) apaga mesmo assim: é um cadeado nosso que morreu na escrita. */
export function soltar(cadeado: string, pid: number): void {
  const atual = lerDono(cadeado);
  if (atual && atual.pid !== pid) return; // não é meu
  rmSync(cadeado, { recursive: true, force: true });
}

/** Espera o cadeado com teto (regra: todo polling tem teto). Devolve false se o teto venceu. */
export async function esperar(cadeado: string, dono: Dono, tetoMs: number, intervaloMs = 5000, avisar = (d: Dono) => {}): Promise<boolean> {
  const fim = Date.now() + tetoMs;
  let ultimo = '';
  for (;;) {
    const atual = tentar(cadeado, dono);
    if (!atual) return true;
    const chave = `${atual.pid}:${atual.oque}`;
    if (chave !== ultimo) { avisar(atual); ultimo = chave; }
    if (Date.now() + intervaloMs > fim) return false;
    await new Promise((r) => setTimeout(r, intervaloMs));
  }
}
