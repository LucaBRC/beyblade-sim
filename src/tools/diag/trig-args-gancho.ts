// claude---(trig)
// Gancho de carregamento do Node para o trig-args.ts: reescreve, SÓ EM MEMÓRIA, cada chamada transcendental de
// src/sim, src/core e src/content para a sonda global `__trigSonda`, com o `arquivo:linha` da chamada. O código do sim
// não muda no disco; sem o gancho registrado, nada disso existe. A linha não muda (a troca é na mesma linha).

const FUNCOES = /\bMath\.(sin|cos|tan|atan2|atan|asin|acos|hypot)\(/g;
const POLI = /(?<!function\s)\b(cosPoli|senPoli|atan2Poli)\(/g;
const PASTAS = /\/src\/(sim|core|content)\//;

/** Troca as chamadas de uma fonte; `rel` é o caminho relativo à raiz, com '/'. Exportada para o teste. */
export function reescrever(fonte: string, rel: string): string {
  const linhas = fonte.split('\n');
  for (let i = 0; i < linhas.length; i++) {
    const ponto = `${rel}:${i + 1}`;
    linhas[i] = linhas[i]!
      .replace(FUNCOES, (_m, f: string) => `globalThis.__trigSonda.${f}(${JSON.stringify(ponto)}, `)
      .replace(POLI, (_m, f: string) => `globalThis.__trigSonda.${f}(${JSON.stringify(ponto)}, `);
  }
  return linhas.join('\n');
}

interface Carregado { format?: string | null; source?: string | ArrayBuffer | Uint8Array | null; shortCircuit?: boolean }
type ProximoLoad = (url: string, ctx: unknown) => Promise<Carregado>;

export async function load(url: string, ctx: unknown, proximo: ProximoLoad): Promise<Carregado> {
  const r = await proximo(url, ctx);
  const caminho = decodeURIComponent(url).split('\\').join('/');
  const m = PASTAS.exec(caminho);
  if (!url.startsWith('file:') || !m || !caminho.endsWith('.ts') || caminho.endsWith('/trig-poli.ts') || r.source == null) return r;
  const texto = typeof r.source === 'string' ? r.source : new TextDecoder().decode(r.source);
  const rel = caminho.slice(m.index + 1);
  return { ...r, source: reescrever(texto, rel) };
}
