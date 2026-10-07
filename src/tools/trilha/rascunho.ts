// claude---(trilha-listar)
// O `trilha fim` move o _rascunho/ (arquivo não rastreado da worktree) para rascunhos/<trilha>/_rascunho antes de remover a worktree: ignorar e remover
// apagaria trabalho. Sem sobrescrever (se o destino já existe, sufixo de data e hora) e só apaga a origem depois de conferir que a cópia tem o mesmo número
// de arquivos e de bytes. Outro arquivo sujo continua barrando o fim. O mesmo vale para o que o git ignora e não se regenera (as medidas de
// .fidelidade/): a remoção da worktree o apagaria em silêncio.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';

export interface Contagem { readonly arquivos: number; readonly bytes: number; readonly links: number }

const dois = (n: number): string => String(n).padStart(2, '0');

/** AAAAMMDD-HHMMSS, na hora local. */
export function sufixoDeData(d: Date): string {
  return `${d.getFullYear()}${dois(d.getMonth() + 1)}${dois(d.getDate())}-${dois(d.getHours())}${dois(d.getMinutes())}${dois(d.getSeconds())}`;
}

/** rascunhos/<trilha>/<item>; se já existe, <item>-AAAAMMDD-HHMMSS (e -2, -3... no mesmo segundo). Nunca devolve um caminho que existe. */
export function destinoRascunho(rascunhos: string, trilha: string, agora: Date, existe: (caminho: string) => boolean, item = '_rascunho'): string {
  const base = join(rascunhos, trilha, item);
  if (!existe(base)) return base;
  const datado = `${base}-${sufixoDeData(agora)}`;
  if (!existe(datado)) return datado;
  let n = 2;
  while (existe(`${datado}-${n}`)) n++;
  return `${datado}-${n}`;
}

/** Arquivos e bytes de uma árvore; link simbólico (ou junction) não é seguido, só contado. */
export function contar(dir: string): Contagem {
  let arquivos = 0, bytes = 0, links = 0;
  for (const nome of readdirSync(dir)) {
    const caminho = join(dir, nome);
    const st = lstatSync(caminho);
    if (st.isSymbolicLink()) links++;
    else if (st.isDirectory()) {
      const sub = contar(caminho);
      arquivos += sub.arquivos; bytes += sub.bytes; links += sub.links;
    } else { arquivos++; bytes += st.size; }
  }
  return { arquivos, bytes, links };
}

const copiarTudo = (de: string, para: string): void => cpSync(de, para, { recursive: true, errorOnExist: true, force: false });

/** Copia, confere arquivos e bytes e só então apaga a origem. Com link simbólico dentro não mexe em nada (o rm poderia seguir o link). */
export function moverRascunho(origem: string, destino: string, copiar: (de: string, para: string) => void = copiarTudo): Contagem {
  const antes = contar(origem);
  if (antes.links > 0) throw new Error(`${origem} tem ${antes.links} link(s) simbólico(s)/junction(s): não mexo, mova à mão`);
  mkdirSync(dirname(destino), { recursive: true });
  copiar(origem, destino);
  const depois = contar(destino);
  if (depois.arquivos !== antes.arquivos || depois.bytes !== antes.bytes) {
    const de = `${antes.arquivos} arquivos/${antes.bytes} B`, para = `${depois.arquivos}/${depois.bytes}`;
    throw new Error(`a cópia do rascunho diverge da origem (${de} → ${para}): origem mantida, cópia em ${destino}`);
  }
  rmSync(origem, { recursive: true, force: true });
  return depois;
}

/** O que o `fim` faz antes de remover a worktree: barra se há arquivo sujo fora do _rascunho/ e, se há _rascunho/, move. Devolve o destino (ou null). */
export function prepararFim(pasta: string, rascunhos: string, nome: string, sujos: number, agora: Date = new Date()): string | null {
  if (sujos > 0) throw new Error(`${pasta} tem ${sujos} arquivo(s) sujo(s) fora de _rascunho/: commite ou descarte antes do fim`);
  const origem = join(pasta, '_rascunho');
  if (!existsSync(origem)) return null;
  const destino = destinoRascunho(rascunhos, nome, agora, existsSync);
  moverRascunho(origem, destino);
  return destino;
}

/** Ignorados pelo git que não se regeneram e que o `fim` move em vez de apagar. */
export const GUARDAR_NO_FIM = ['.fidelidade'] as const;

/** Move o que há de GUARDAR_NO_FIM na worktree para rascunhos/<trilha>/<item> (mesma conferência da cópia). Devolve os destinos. */
export function guardarIgnorados(pasta: string, rascunhos: string, nome: string, agora: Date = new Date()): string[] {
  const movidos: string[] = [];
  for (const item of GUARDAR_NO_FIM) {
    const origem = join(pasta, item);
    if (!existsSync(origem)) continue;
    const destino = destinoRascunho(rascunhos, nome, agora, existsSync, item);
    moverRascunho(origem, destino);
    movidos.push(destino);
  }
  return movidos;
}
