// claude---(testes-camadas)
// A parte com disco e git do gatilho dos testes pesados (gatilho.ts é puro): o diff contra o master, os glb de public/modelos
// e o registro da última pesada verde.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import type { Carimbo } from '../carimbo/carimbo.ts';
import { compararGlb } from './gatilho.ts';
import type { GlbAtual, SituacaoAssets } from './gatilho.ts';

const git = (args: string[], cwd: string): string => execFileSync(
  'git', ['-c', 'core.quotepath=off', ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 },
).trim();
const linhas = (s: string): string[] => s.split('\n').map((l) => l.trim()).filter(Boolean);

const REGISTRO = '.portao/pesados-ok.json';

/** O que a última pesada verde desta worktree viu: o commit e o hash de cada glb de public/modelos. */
export interface Registro { readonly commit: string; readonly quando: string; readonly sujo: boolean; readonly glb: Readonly<Record<string, string>> }

export function lerRegistro(cwd: string): Registro | null {
  try { return JSON.parse(readFileSync(join(cwd, REGISTRO), 'utf8')) as Registro; } catch { return null; }
}

/** O commit onde o ramo se separa do master (master local, senão origin/master); null se nenhum existe. */
export function baseDoMaster(cwd: string): string | null {
  for (const ref of ['master', 'origin/master']) {
    try { return git(['merge-base', 'HEAD', ref], cwd) || null; } catch { /* tenta o próximo */ }
  }
  return null;
}

/**
 * Arquivos mudados contra o master: commitados no ramo, não commitados e novos (não rastreados). Soma o que mudou desde a última pesada verde, se o commit dela
 * ainda existe (comparar só com o master daria vazio logo depois do merge). null = não deu para calcular.
 */
export function arquivosDoDiff(cwd: string, base: string | null = baseDoMaster(cwd), ultimaPesada?: string): string[] | null {
  if (base === null) return null;
  try {
    const out = new Set([...linhas(git(['diff', '--name-only', base], cwd)), ...linhas(git(['ls-files', '--others', '--exclude-standard'], cwd))]);
    if (ultimaPesada) { try { for (const a of linhas(git(['diff', '--name-only', ultimaPesada], cwd))) out.add(a); } catch { /* commit sumiu: só o master */ } }
    return [...out].sort();
  } catch { return null; }
}

/** Os ids de data/beys (nome do arquivo sem .ts). */
export function idsDosBeys(cwd: string): string[] {
  return readdirSync(join(cwd, 'data/beys')).filter((f) => /^[a-z0-9][a-z0-9-]*\.ts$/.test(f)).map((f) => f.slice(0, -3)).sort();
}

/** Cada glb de public/modelos (cabeçalho glTF binário como o de electron/politica.cjs, e o hash do conteúdo); null se a pasta não existe aqui. */
export function glbsAtuais(cwd: string, ids: readonly string[]): Map<string, GlbAtual> | null {
  const pasta = join(cwd, 'public/modelos');
  if (!existsSync(pasta)) return null;
  const mapa = new Map<string, GlbAtual>();
  for (const id of ids) {
    const arquivo = join(pasta, `${id}.glb`);
    if (!existsSync(arquivo)) continue;
    const b = readFileSync(arquivo);
    const valido = b.length >= 12 && b.toString('ascii', 0, 4) === 'glTF' && b.readUInt32LE(4) === 2 && b.readUInt32LE(8) === b.length;
    mapa.set(id, { valido, hash: createHash('sha1').update(b).digest('hex') });
  }
  return mapa;
}

/** Os glb de public/modelos contra data/beys e o registro da última pesada verde (ver compararGlb). */
export function glbEmDesacordo(cwd: string, registro: Registro | null): string[] {
  return compararGlb(idsDosBeys(cwd), glbsAtuais(cwd, idsDosBeys(cwd)), registro?.glb ?? null);
}

/** Depois de uma pesada verde: guarda o commit e o hash de cada glb que ela conferiu (sem pasta public/modelos, sem glb). */
export function gravarRegistro(cwd: string, c: Carimbo): void {
  const atual = glbsAtuais(cwd, idsDosBeys(cwd));
  const glb = Object.fromEntries([...(atual ?? new Map<string, GlbAtual>())].map(([id, g]) => [id, g.hash]));
  mkdirSync(join(cwd, '.portao'), { recursive: true });
  writeFileSync(join(cwd, REGISTRO), JSON.stringify({ commit: c.commit, quando: c.quando, sujo: c.sujo, glb } satisfies Registro, null, 2));
}

/** O estado dos assets: a lista do pacote (recursosObrigatorios de electron/politica.cjs, a mesma do PORTAO_EXIGE_ASSETS) contra public/ desta máquina. */
export function situacaoAssets(cwd: string): SituacaoAssets {
  const { recursosObrigatorios } = createRequire(import.meta.url)('../../../electron/politica.cjs') as { recursosObrigatorios: (ids: string[]) => string[] };
  const exigidos = recursosObrigatorios(idsDosBeys(cwd));
  return {
    temPublic: existsSync(join(cwd, 'public/modelos')),
    presentes: exigidos.filter((r) => existsSync(join(cwd, 'public', r))).length,
    total: exigidos.length,
    pecas: existsSync(join(cwd, 'public/modelos/pecas')),
  };
}
