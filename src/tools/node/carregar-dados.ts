// claude---(content-carregar-dados-node)
// Carrega data/**/*.ts do disco (Node) e valida. No navegador, usar dados-navegador.ts.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validarModulos } from '../../content/carregar.ts';
import type { Dados } from '../../content/carregar.ts';

/** Raiz padrão: a do repositório (src/tools/node → três níveis acima). */
const RAIZ_PADRAO = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', '..');

export async function carregarDadosNode(raiz: string = RAIZ_PADRAO): Promise<Dados> {
  const pasta = join(raiz, 'data');
  if (!existsSync(pasta)) throw new Error(`pasta data/ não encontrada em ${raiz}`);

  const modulos: Record<string, unknown> = {};
  const falhas: string[] = [];
  const relativos = readdirSync(pasta, { recursive: true, encoding: 'utf8' }).filter((p) => p.endsWith('.ts'));
  for (const relativo of relativos) {
    const chave = `data/${relativo.replace(/\\/g, '/')}`;
    try {
      modulos[chave] = await import(pathToFileURL(join(pasta, relativo)).href);
    } catch (e) {
      falhas.push(`${chave} → import: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  const dados = validarModulos(modulos);
  dados.erros.push(...falhas);
  return dados;
}
