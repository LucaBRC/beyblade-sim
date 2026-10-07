// claude---(sfx-bonitos)
// Baixa os arquivos de som das entradas do manifesto. Saiu do motor.ts (que chegou às 199 linhas) para ele poder baixar em duas levas: o conjunto de
// sempre no boot e o banco CC0 só quando a opção `arcade.som.banco` liga. Sem AudioContext: só `fetch` (injetável, para o teste contar os pedidos).

import type { ManifestoSfx } from './manifesto.ts';

/** Baixa o arquivo de cada entrada para `destino` (nome → bytes); o que falha vira aviso e fica de fora. */
export async function baixarSons(
  entradas: ReadonlyArray<readonly [string, ManifestoSfx[string]]>, destino: Map<string, ArrayBuffer>, buscar: typeof fetch = fetch
): Promise<void> {
  await Promise.allSettled(entradas.map(async ([nome, info]) => {
    try {
      const resp = await buscar(info.url);
      if (resp.ok) destino.set(nome, await resp.arrayBuffer());
    } catch {
      console.warn(`SFX: falha ao carregar som ${nome}`);
    }
  }));
}
