// claude---(painel)
// Reescreve o valor de UMA chave num arquivo de data/tuning/ (texto entra, texto sai). Puro: não toca em disco.
// Troca só o literal numérico da chave; comentário, vírgula, `fonte`, ordem e quebras de linha (CRLF) ficam como estão.
// Recusa o que não consegue trocar com certeza (chave ausente ou repetida, valor que é conta e não literal).

/** `ausente`: a chave não está no arquivo (outro arquivo de tuning pode tê-la); sem ele, está mas não dá para trocar. */
export type ResultadoReescrita = { ok: true; texto: string } | { ok: false; erro: string; ausente?: boolean };

const LITERAL = String.raw`-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?`;
const escapar = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Só uma linha por chave, `'chave': 0.5, // nota`; a chave pode ter aspas simples, duplas ou nenhuma. */
function padraoDaLinha(chave: string): RegExp {
  const k = escapar(chave);
  return new RegExp(String.raw`^(\s*(?:'${k}'|"${k}"|${k})\s*:\s*)(${LITERAL})(\s*,?\s*(?://.*)?)$`);
}

/** Quais linhas começam dentro de um comentário de bloco (o `//` de fim de linha é cortado antes de contar). */
function linhasDeBloco(linhas: readonly string[]): boolean[] {
  let dentro = false;
  return linhas.map((l) => {
    const comeca = dentro;
    for (const m of (dentro ? l : l.replace(/\/\/.*$/, '')).matchAll(/\/\*|\*\//g)) dentro = m[0] === '/*';
    return comeca;
  });
}

export function reescreverTuning(texto: string, chave: string, valor: number): ResultadoReescrita {
  if (!Number.isFinite(valor)) return { ok: false, erro: `valor ${valor} não é um número finito` };
  const linhas = texto.split('\n'); // um \r no fim da linha cai no último grupo e volta igual
  const re = padraoDaLinha(chave);
  const achadas: number[] = [];
  let ligada = false; // a chave aparece numa linha, mas com valor que não é literal?
  const aberta = new RegExp(String.raw`^\s*(?:'${escapar(chave)}'|"${escapar(chave)}"|${escapar(chave)})\s*:`);
  const comentadas = linhasDeBloco(linhas);
  linhas.forEach((l, i) => {
    if (comentadas[i]) return; // dentro de /* */: a chave que está só ali não existe
    if (re.test(l.replace(/\r$/, ''))) achadas.push(i);
    else if (aberta.test(l)) ligada = true;
  });
  if (achadas.length > 1) return { ok: false, erro: `chave '${chave}' repetida no arquivo (linhas ${achadas.map((i) => i + 1).join(', ')})` };
  if (achadas.length === 0) {
    return ligada
      ? { ok: false, erro: `chave '${chave}' existe, mas o valor no arquivo não é um número literal` }
      : { ok: false, erro: `chave '${chave}' não está neste arquivo`, ausente: true };
  }
  const i = achadas[0]!;
  const cr = linhas[i]!.endsWith('\r') ? '\r' : '';
  linhas[i] = linhas[i]!.replace(/\r$/, '').replace(re, (_t, antes: string, _v: string, depois: string) => `${antes}${String(valor)}${depois}`) + cr;
  return { ok: true, texto: linhas.join('\n') };
}
