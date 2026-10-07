// claude---(atributos-v4)
// Os impactos de uma série de Σjn por tick do par, com a definição do arcade-coice.ts (disparosCoice): o par começa armado; um impacto abre no 1º tick
// com jn > 0 estando armado e fecha quando o par fica `rearme` ticks seguidos sem impulso (aí ele rearma). Um buraco menor que `rearme` não abre
// impacto novo: é a mesma moagem. O impacto que a série corta no meio (a rodada acabou) sai com `cortado`.

export interface Segmento {
  /** índice do 1º tick com impulso */
  readonly inicio: number;
  /** índice do último tick com impulso */
  readonly ultimo: number;
  /** ticks com impulso */
  readonly ticks: number;
  /** a série acabou antes dos `rearme` ticks sem impulso */
  readonly cortado: boolean;
}

export function segmentar(jns: readonly number[], rearme: number): Segmento[] {
  const saida: Segmento[] = [];
  let sem = rearme, aberto: { inicio: number; ultimo: number; ticks: number } | null = null;
  for (let t = 0; t < jns.length; t++) {
    if ((jns[t] as number) > 0) {
      if (!aberto && sem >= rearme) aberto = { inicio: t, ultimo: t, ticks: 1 };
      else if (aberto) { aberto.ultimo = t; aberto.ticks++; }
      sem = 0;
    } else if (++sem >= rearme && aberto) { saida.push({ ...aberto, cortado: false }); aberto = null; }
  }
  if (aberto) saida.push({ ...aberto, cortado: true });
  return saida;
}

/** O --tuning (`chave=valor,...`) só com chaves do catálogo (listarParametros): chave sem efeito não passa calada. */
export function lerTuning(texto: string, chaves: readonly string[]): Record<string, number> {
  const conhecidas = new Set(chaves), saida: Record<string, number> = {};
  for (const kv of texto.split(',').filter(Boolean)) {
    const [k = '', v = ''] = kv.split('=');
    if (!conhecidas.has(k)) throw new Error(`--tuning: a chave "${k}" não está no catálogo (listarParametros); a medida não mediria nada`);
    if (v.trim() === '' || !Number.isFinite(Number(v))) throw new Error(`--tuning: o valor de "${k}" não é número ("${v}")`);
    saida[k] = Number(v);
  }
  return saida;
}
