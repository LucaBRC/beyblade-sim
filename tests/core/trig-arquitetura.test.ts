// claude---(trig)
// O módulo src/core/trig só usa + − × ÷, comparações, literais e Math.sqrt/abs/floor/round/trunc: nada de outra função
// do Math (nem Math.PI), de `**`, de operador de bits ou `%`, nem de typed array/DataView/BigInt. Varre TOKENS com o
// scanner do TypeScript (comentários e strings ficam de fora; `||` e `&&` não se confundem com `|` e `&`).
import { describe, it, expect } from 'vitest';
import ts from 'typescript';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PASTA = fileURLToPath(new URL('../../src/core/trig/', import.meta.url));
const MATH_PERMITIDO = new Set(['sqrt', 'abs', 'floor', 'round', 'trunc']);
const K = ts.SyntaxKind;
const OPERADORES_PROIBIDOS = new Set<ts.SyntaxKind>([
  K.AsteriskAsteriskToken, K.AsteriskAsteriskEqualsToken, K.AmpersandToken, K.AmpersandEqualsToken, K.BarToken,
  K.BarEqualsToken, K.CaretToken, K.CaretEqualsToken, K.TildeToken, K.LessThanLessThanToken, K.LessThanLessThanEqualsToken,
  K.GreaterThanGreaterThanToken, K.GreaterThanGreaterThanEqualsToken, K.GreaterThanGreaterThanGreaterThanToken,
  K.GreaterThanGreaterThanGreaterThanEqualsToken, K.PercentToken, K.PercentEqualsToken,
]);
const IDENTIFICADORES_PROIBIDOS = new Set(['Float64Array', 'Float32Array', 'BigInt64Array', 'BigUint64Array', 'Int32Array',
  'Uint32Array', 'Uint8Array', 'ArrayBuffer', 'DataView', 'BigInt']);

/** violações de um texto TS: `linha: o que` */
export function violacoesTrig(texto: string): string[] {
  const sc = ts.createScanner(ts.ScriptTarget.Latest, true, ts.LanguageVariant.Standard, texto);
  const erros: string[] = [];
  const pilha: ('chave' | 'modelo')[] = [];
  const linha = () => texto.slice(0, sc.getTokenStart()).split('\n').length;
  let tok = sc.scan();
  while (tok !== K.EndOfFileToken) {
    if (tok === K.GreaterThanToken) tok = sc.reScanGreaterToken(); // o scanner devolve `>` sozinho (genéricos): junta `>>`, `>>=`…
    // os pedaços de template string (`...${` e `}...`) são texto, não código
    if (tok === K.TemplateHead) pilha.push('modelo');
    else if (tok === K.OpenBraceToken) pilha.push('chave');
    else if (tok === K.CloseBraceToken) {
      if (pilha[pilha.length - 1] === 'modelo') {
        tok = sc.reScanTemplateToken(false);
        if (tok === K.TemplateTail) pilha.pop();
      } else pilha.pop();
    } else if (OPERADORES_PROIBIDOS.has(tok)) erros.push(`${linha()}: operador ${sc.getTokenText()}`);
    else if (tok === K.Identifier && IDENTIFICADORES_PROIBIDOS.has(sc.getTokenValue())) erros.push(`${linha()}: ${sc.getTokenValue()}`);
    else if (tok === K.Identifier && sc.getTokenValue() === 'Math') {
      const l = linha();
      const ponto = sc.scan();
      const nome = ponto === K.DotToken ? sc.scan() : ponto;
      if (ponto !== K.DotToken || nome !== K.Identifier || !MATH_PERMITIDO.has(sc.getTokenValue())) {
        erros.push(`${l}: Math.${sc.getTokenText()}`);
      }
    }
    tok = sc.scan();
  }
  return erros;
}

describe('arquitetura do src/core/trig', () => {
  it('nenhum arquivo usa função do Math fora da lista, **, operador de bits, % ou typed array', () => {
    const arquivos = readdirSync(PASTA).filter((a) => a.endsWith('.ts'));
    expect(arquivos.length).toBeGreaterThanOrEqual(7);
    const erros = arquivos.flatMap((a) => violacoesTrig(readFileSync(join(PASTA, a), 'utf8')).map((e) => `${a}:${e}`));
    expect(erros).toEqual([]);
  });

  it('a varredura pega as violações e ignora comentários, strings e || &&', () => {
    const ruim = [
      'const q = n & 3;', 'const p = a ** b;', 'const s = Math.sin(x);', 'const pi = Math.PI;', 'const m = x % 4;',
      'const v = new Float64Array(1);', 'n >>= 1;', 'const t = ~x;', 'const f = Math["cos"];', 'const r = a | 0;',
      'const g = `a ${Math.exp(1)} b`;', 'const h = `${a}` + (b ^ c);',
    ];
    for (const linha of ruim) expect(violacoesTrig(linha), linha).toHaveLength(1);
    const bom = [
      '// Math.sin >> |x| & 3 ** 2 % 4', '/* Math.atan2(y, x) */', "const s = 'Math.cos | x';", 'const c = a || b && !d;',
      'const r = Math.sqrt(Math.abs(x)) + Math.floor(y) - Math.round(z) * Math.trunc(w);',
      'const e = `|x| = ${ax} fora (limite ${LIM})`; const z = a / b;',
    ];
    for (const linha of bom) expect(violacoesTrig(linha), linha).toEqual([]);
  });
});
