// claude---(a1-colunas)
// Limite de colunas por linha: o de 200 linhas por arquivo era burlado com linhas enormes (uma tinha 1 769 colunas).
// Vale para os .ts/.cjs/.mjs escritos à mão de src/, tests/, data/, pipeline/ e electron/ (fora: *.gerado.ts, .json, .md, docs/, public/).
// Exceção sem lista: uma linha que não dá para quebrar porque o excesso é só um literal indivisível (uma string, um pedaço de
// template, uma regex) ou uma URL de comentário. Indivisível = o item sozinho, com a indentação e uma pontuação, já passa do limite.
// Dois literais de 100 colunas na mesma linha NÃO são isenção: cada um cabe numa linha própria, então a linha se quebra.
import ts from 'typescript';

export const MAX_COLUNAS = 160;

export interface Arquivo {
  caminho: string; // relativo à raiz, com '/'
  texto: string;
}

export interface LinhaLonga {
  linha: number; // 1-based
  colunas: number;
}

/** Faixas [início, fim) do arquivo que uma quebra de linha não pode dividir: strings, templates e regex. */
export function faixasDeLiterais(caminho: string, texto: string): Array<[number, number]> {
  const tipo = caminho.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS;
  const fonte = ts.createSourceFile(caminho, texto, ts.ScriptTarget.Latest, true, tipo);
  const faixas: Array<[number, number]> = [];
  const ver = (n: ts.Node): void => {
    const k = n.kind;
    if (k === ts.SyntaxKind.StringLiteral || k === ts.SyntaxKind.NoSubstitutionTemplateLiteral
      || k === ts.SyntaxKind.TemplateHead || k === ts.SyntaxKind.TemplateMiddle || k === ts.SyntaxKind.TemplateTail
      || k === ts.SyntaxKind.RegularExpressionLiteral) {
      faixas.push([n.getStart(fonte), n.getEnd()]);
    }
    ts.forEachChild(n, ver);
  };
  ver(fonte);
  return faixas;
}

const URL_EM_COMENTARIO = /https?:\/\/\S+/g;

/** Linhas acima do limite que NÃO são isentas (ver o cabeçalho). */
export function linhasLongas(caminho: string, texto: string, max = MAX_COLUNAS): LinhaLonga[] {
  const linhas = texto.replace(/^\uFEFF/, '').split('\n');
  const candidatas = linhas.map((l) => l.replace(/\r$/, '').length).some((c) => c > max);
  if (!candidatas) return [];
  const limpo = texto.replace(/^\uFEFF/, '');
  const faixas = faixasDeLiterais(caminho, limpo);
  const saida: LinhaLonga[] = [];
  let inicio = 0;
  linhas.forEach((bruta, i) => {
    const linha = bruta.replace(/\r$/, '');
    const fim = inicio + linha.length;
    const comeco = inicio;
    inicio += bruta.length + 1;
    if (linha.length <= max) return;
    const indentacao = linha.length - linha.trimStart().length;
    // átomos: [início, fim) relativos à linha, e a indentação que o átomo carrega se ficasse sozinho
    const atomos: Array<[number, number, number]> = [];
    for (const [a, b] of faixas) {
      if (b <= comeco || a >= fim) continue;
      const continuacao = a < comeco; // a linha começa dentro do literal: a indentação faz parte dele
      atomos.push([Math.max(a, comeco) - comeco, Math.min(b, fim) - comeco, continuacao ? 0 : indentacao]);
    }
    for (const m of linha.matchAll(URL_EM_COMENTARIO)) {
      const dentro = atomos.some(([a, b]) => m.index >= a && m.index < b); // URL dentro de string já é um átomo
      if (!dentro) atomos.push([m.index, m.index + m[0].length, indentacao]);
    }
    let resto = linha.length;
    for (const [a, b, ind] of atomos) {
      if (ind + (b - a) + 1 > max) resto -= b - a; // sozinho já não cabe: indivisível
    }
    if (resto > max || resto === linha.length) saida.push({ linha: i + 1, colunas: linha.length });
  });
  return saida;
}

export function violacoesDeColunas(arquivos: Arquivo[], max = MAX_COLUNAS): string[] {
  const erros: string[] = [];
  for (const a of arquivos) {
    if (a.caminho.endsWith('.gerado.ts')) continue;
    for (const l of linhasLongas(a.caminho, a.texto, max)) {
      erros.push(`${a.caminho}:${l.linha}: ${l.colunas} colunas (máximo ${max}); quebre a linha`);
    }
  }
  return erros;
}
