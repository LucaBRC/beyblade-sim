// claude---(infra-agentes)
// Onde mora cada trilha: worktree em <pai do repositório principal>/wt/<nome>, branch trilha/<nome>,
// node_modules como junction para o do repositório principal (sem npm install por trilha).

import { dirname, join } from 'node:path';

const NOME = /^[a-z0-9][a-z0-9-]{1,40}$/;

export function nomeValido(nome: string): boolean {
  return NOME.test(nome);
}

export interface Trilha { readonly pasta: string; readonly ramo: string; readonly nodeModules: string; readonly alvo: string }

/** `principal` = raiz do repositório principal (ex.: D:\beyblade\sim). */
export function trilhaDe(principal: string, nome: string): Trilha {
  if (!nomeValido(nome)) throw new Error(`nome de trilha inválido: '${nome}' (minúsculas, dígitos e hífen)`);
  const pasta = join(dirname(principal), 'wt', nome);
  return { pasta, ramo: `trilha/${nome}`, nodeModules: join(pasta, 'node_modules'), alvo: join(principal, 'node_modules') };
}
