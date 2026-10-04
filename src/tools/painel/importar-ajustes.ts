// claude---(salvar-exe)
// npm run ajustes:importar [arquivo]: leva os ajustes salvos no app (D:\beyblade\app\dados\ajustes-salvos.json) para
// data/tuning/, pelo MESMO caminho do Salvar do painel (salvarTuning: só chave calibrável, dentro da faixa, reescrevendo
// só a linha). Imprime o que mudou; não faz commit e não apaga o JSON do app.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listarParametros } from '../../content/parametros.ts';
import type { Parametro } from '../../content/parametros.ts';
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { salvarTuning } from './salvar.ts';
import { regerarCatalogo } from './plugin-vite.ts';

const { lerSalvos } = createRequire(import.meta.url)('../../../electron/ajustes.cjs') as {
  lerSalvos(arquivo: string): { valores: Record<string, number>; gravadoEm: string | null; aviso?: string };
};
export const ARQUIVO_DO_APP = 'D:/beyblade/app/dados/ajustes-salvos.json';
const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', '..');

export interface RelatorioImportar { mudou: string[]; igual: string[]; recusado: string[]; aviso?: string }

/** Grava cada chave do JSON em data/tuning/ de `raiz`. Puro de rede e de git. */
export async function importarAjustes(raiz: string, arquivo: string, catalogo?: readonly Parametro[]): Promise<RelatorioImportar> {
  const salvos = lerSalvos(arquivo);
  const rel: RelatorioImportar = { mudou: [], igual: [], recusado: [], ...(salvos.aviso ? { aviso: salvos.aviso } : {}) };
  const cat = catalogo ?? listarParametros(await carregarDadosNode(raiz)); // o teste passa o catálogo real e uma raiz temporária
  for (const [chave, valor] of Object.entries(salvos.valores)) {
    const atual = cat.find((p) => p.chave === chave)?.valor;
    const r = salvarTuning(raiz, cat, chave, valor);
    if (!r.ok) rel.recusado.push(`${chave}: ${r.erro}`);
    else if (atual === valor) rel.igual.push(chave);
    else rel.mudou.push(`${chave}: ${atual} → ${valor} (${r.arquivo})`);
  }
  return rel;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const rel = await importarAjustes(RAIZ, process.argv[2] ?? ARQUIVO_DO_APP);
  if (rel.aviso) console.log(rel.aviso);
  console.log(`mudou (${rel.mudou.length}):\n${rel.mudou.map((l) => `  ${l}`).join('\n')}`);
  console.log(`já era assim (${rel.igual.length}): ${rel.igual.join(', ')}`);
  if (rel.recusado.length) console.log(`RECUSADO (${rel.recusado.length}):\n${rel.recusado.map((l) => `  ${l}`).join('\n')}`);
  if (rel.mudou.length) console.log(`catálogo: ${await regerarCatalogo(RAIZ)}\nConfira com git diff; nenhum commit foi feito.`);
}
