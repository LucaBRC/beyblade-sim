// claude---(infra-agentes)
// Fila de medição entre worktrees: uma medida pesada (fidelidade, bench, calibração, oráculo) por vez
// na máquina. Com 9 agentes medindo junto, teste estourava o tempo e a fidelidade passava de 10 min.
// O cadeado é um diretório (mkdir é atômico), em D:\beyblade\sim\.fila-medicao (dirname do --git-common-dir, ou BEY_FILA),
// comum a todas as worktrees. Dono morto (pid que não existe mais) libera o cadeado.
// claude---(trilha-listar) só o comentário: dizia D:\beyblade\wt\.fila-medicao

import { mkdirSync, rmSync, writeFileSync, readFileSync, statSync } from 'node:fs';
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
 * Tenta pegar o cadeado uma vez. Devolve null se pegou, ou o dono atual (vivo) se não.
 * claude---(slot-teste) `maxOrfaoMs`: o cadeado sem dono.json mais velho que isto é liberado (`agora` só existe para o teste).
 */
export function tentar(cadeado: string, dono: Dono, maxOrfaoMs = IDADE_MAX_ORFAO_MS, agora = Date.now()): Dono | null {
  try {
    mkdirSync(cadeado);
  } catch {
    const atual = lerDono(cadeado);
    if (atual && vivo(atual.pid)) return atual;
    // dono morto: libera. dono.json ainda não escrito: só libera depois da idade máxima (o chamador decide o resto pelo teto)
    if (!atual) {
      if (!orfaoVelho(idadeDoCadeado(cadeado, agora), maxOrfaoMs)) return { pid: -1, onde: '?', oque: 'cadeado sem dono.json', desde: '?' };
    } else if (lerDono(cadeado)?.pid !== atual.pid) return tentar(cadeado, dono, maxOrfaoMs, agora); // outro já o trocou: não apaga o dele
    rmSync(cadeado, { recursive: true, force: true });
    return tentar(cadeado, dono, maxOrfaoMs, agora);
  }
  writeFileSync(join(cadeado, 'dono.json'), JSON.stringify(dono));
  return null;
}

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
