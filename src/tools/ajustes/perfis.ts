// claude---(ajustes)
// Perfis do lado da janela: o que vai num perfil, a comparação perfil × salvo e o JSON de exportar e importar. Puro.
// O arquivo é gravado pela rota do Vite (src/tools/painel/perfis.ts); a batalha o aplica como camada (canal-ajustes.ts).
import { nomeInvalido } from '../../content/perfis.ts';
import type { Item } from './itens.ts';

export const FORMATO = 'beyblade-perfil';

/** Um perfil guarda só o que difere do disco: as chaves arrastáveis cujo valor em uso não é o salvo. */
export function diferencasDoSalvo(itens: readonly Item[], atual: (chave: string) => number | undefined): Record<string, number> {
  const v: Record<string, number> = {};
  for (const i of itens) {
    const a = atual(i.chave);
    if (i.faixa && a !== undefined && a !== i.salvoSi) v[i.chave] = a;
  }
  return v;
}

export interface Diferenca { item: Item; salvoSi: number; perfilSi: number }

/** Perfil × salvo: cada chave do perfil que muda algo, na ordem dos itens (chave fora do catálogo fica de fora). */
export function compararComSalvo(itens: readonly Item[], perfil: Readonly<Record<string, number>>): Diferenca[] {
  return itens.filter((i) => perfil[i.chave] !== undefined && perfil[i.chave] !== i.salvoSi)
    .map((i) => ({ item: i, salvoSi: i.salvoSi, perfilSi: perfil[i.chave]! }));
}

/** O que mandar à batalha para ela ficar no perfil `alvo`: o valor do perfil, ou o salvo nas chaves que ele não tem. */
export function valoresParaCarregar(
  itens: readonly Item[], alvo: Readonly<Record<string, number>>, atual: (chave: string) => number | undefined
): Record<string, number> {
  const v: Record<string, number> = {};
  for (const i of itens) {
    if (!i.faixa) continue;
    const quero = alvo[i.chave] ?? i.salvoSi;
    if (quero !== atual(i.chave)) v[i.chave] = quero;
  }
  return v;
}

export function exportar(nome: string, valores: Readonly<Record<string, number>>): string {
  const ordenado = Object.fromEntries(Object.keys(valores).sort().map((k) => [k, valores[k]]));
  return JSON.stringify({ formato: FORMATO, versao: 1, nome, valores: ordenado }, null, 2);
}

export type Importado = { ok: true; nome: string; valores: Record<string, number>; ignoradas: string[] } | { ok: false; erro: string };

/** Lê o JSON exportado. Recusa formato estranho, nome inválido e valor fora da faixa; chave desconhecida ou fixa é ignorada e listada. */
export function importar(texto: string, itens: readonly Item[]): Importado {
  let j: unknown;
  try { j = JSON.parse(texto); } catch { return { ok: false, erro: 'não é JSON' }; }
  if (typeof j !== 'object' || j === null) return { ok: false, erro: 'não é um objeto' };
  const { formato, nome, valores } = j as { formato?: unknown; nome?: unknown; valores?: unknown };
  if (formato !== FORMATO) return { ok: false, erro: `formato '${String(formato)}' não é '${FORMATO}'` };
  const ruim = nomeInvalido(nome);
  if (ruim) return { ok: false, erro: ruim };
  if (typeof valores !== 'object' || valores === null || Array.isArray(valores)) return { ok: false, erro: 'valores deve ser um objeto' };
  const porChave = new Map(itens.map((i) => [i.chave, i]));
  const ok: Record<string, number> = {};
  const ignoradas: string[] = [];
  for (const [k, v] of Object.entries(valores)) {
    const i = porChave.get(k);
    if (!i?.faixa) { ignoradas.push(k); continue; }
    if (
      typeof v !== 'number' || !Number.isFinite(v) || v < i.faixa.minSi || v > i.faixa.maxSi
    ) return { ok: false, erro: `'${k}' = ${String(v)} fora da faixa` };
    ok[k] = v;
  }
  return { ok: true, nome: nome as string, valores: ok, ignoradas };
}
