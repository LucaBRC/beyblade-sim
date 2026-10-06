// claude---(ajustes)
// Os perfis da janela de ajustes (F2), sem HTTP: valida contra o catálogo e grava data/tuning/perfis/<nome>.ts (qualquer
// chave calibrável, dentro da faixa) e o marcador do ativo, data/tuning/perfis/_ativo.ts. Nunca toca em data/tuning/*.ts
// (o Salvar do F1 e a calibração são donos deles) e nunca escreve fora de data/tuning/perfis/.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Parametro } from '../../content/parametros.ts';
import { nomeInvalido } from '../../content/perfis.ts';

export type RespostaPerfil =
  | { ok: true; arquivo: string; chaves: number }
  | { ok: false; erro: string };

const PASTA = ['data', 'tuning', 'perfis'] as const;
export const ARQUIVO_ATIVO = '_ativo.ts';

const recusa = (erro: string): RespostaPerfil => ({ ok: false, erro });

/** O texto do arquivo de perfil: uma chave por linha, em ordem, número literal em SI (o `String` do JS volta igual). */
export function textoDoPerfil(nome: string, valores: Readonly<Record<string, number>>): string {
  const linhas = Object.keys(valores).sort().map((k) => `  '${k}': ${String(valores[k])},`);
  return [
    `// claude---(ajustes) perfil '${nome}', gravado pela janela de ajustes (F2). Em SI; chaves do catálogo (docs/parametros.md).`,
    '// Só a batalha o lê, por cima de data/tuning/ (testes, replays e calibração não). Ativo: data/tuning/perfis/_ativo.ts.',
    'export default {',
    ...linhas,
    '};',
    '',
  ].join('\n');
}

/** Recusa se algum par chave → valor não puder virar tuning: fora do catálogo, sem faixa, não finito ou fora da faixa. */
export function validarValores(catalogo: readonly Parametro[], valores: unknown): string | null {
  if (typeof valores !== 'object' || valores === null || Array.isArray(valores)) return 'valores deve ser um objeto {chave: número}';
  for (const [chave, valor] of Object.entries(valores)) {
    const p = catalogo.find((x) => x.chave === chave);
    if (!p) return `chave '${chave}' não existe no catálogo`;
    if (!p.faixa || !p.calibravel) return `'${chave}' é medida única ou número cru: não recebe tuning`;
    if (typeof valor !== 'number' || !Number.isFinite(valor)) return `valor de '${chave}' não é um número finito`;
    if (valor < p.faixa.min || valor > p.faixa.max) return `valor ${valor} fora da faixa de '${chave}' [${p.faixa.min}, ${p.faixa.max}] (SI)`;
  }
  return null;
}

export function gravarPerfil(raiz: string, catalogo: readonly Parametro[], nome: unknown, valores: unknown): RespostaPerfil {
  const ruim = nomeInvalido(nome) ?? validarValores(catalogo, valores);
  if (ruim) return recusa(ruim);
  const n = nome as string, v = valores as Record<string, number>;
  mkdirSync(join(raiz, ...PASTA), { recursive: true });
  writeFileSync(join(raiz, ...PASTA, `${n}.ts`), textoDoPerfil(n, v), 'utf8');
  return { ok: true, arquivo: `data/tuning/perfis/${n}.ts`, chaves: Object.keys(v).length };
}

/** Marca o perfil ativo (null = nenhum). O perfil precisa existir em disco. */
export function ativarPerfil(raiz: string, nome: unknown): RespostaPerfil {
  if (nome !== null) {
    const ruim = nomeInvalido(nome);
    if (ruim) return recusa(ruim);
    if (!existsSync(join(raiz, ...PASTA, `${nome as string}.ts`))) return recusa(`perfil '${nome as string}' não existe em data/tuning/perfis/`);
  }
  const valor = nome === null ? 'null' : `'${nome as string}'`;
  mkdirSync(join(raiz, ...PASTA), { recursive: true });
  writeFileSync(join(raiz, ...PASTA, ARQUIVO_ATIVO),
    `// claude---(ajustes) o perfil que a batalha lê por cima de data/tuning/ (a janela de ajustes, F2, escreve aqui).\nexport default { nome: ${valor} };\n`,
    'utf8');
  return { ok: true, arquivo: `data/tuning/perfis/${ARQUIVO_ATIVO}`, chaves: 0 };
}
