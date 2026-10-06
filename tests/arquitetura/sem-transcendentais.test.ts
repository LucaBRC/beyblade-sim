// claude---(troca-trig)
// Nenhuma transcendental do Math nem `**` com expoente não inteiro em src/sim, src/core, src/content e src/regras: o V8 do Node e o do
// Chrome diferem em até 1 ulp nelas (plano v1, Tarefa 10). As próprias ficam em src/core/trig.
import { describe, it, expect } from 'vitest';
import ts from 'typescript';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const PASTAS = ['src/sim', 'src/core', 'src/content', 'src/regras']; // claude---(a2-ganchos) as regras de jogo rodam no mesmo passo: o mesmo determinismo
const PROIBIDAS = new Set(['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'sinh', 'cosh', 'tanh', 'exp', 'expm1',
  'log', 'log1p', 'log2', 'log10', 'pow', 'cbrt', 'hypot']);
const K = ts.SyntaxKind;

function arquivos(p: string): string[] {
  return readdirSync(p).flatMap((n) => {
    const c = join(p, n);
    return statSync(c).isDirectory() ? arquivos(c) : c.endsWith('.ts') ? [c] : [];
  });
}

// claude---(troca-trig) pela árvore, não pelo scanner: o scanner sozinho não volta ao modo de template depois de um
// `${...}`, e o código entre dois template literals sumia (escaparam mundo.ts:100,101,164,195, medir-parede.ts:55,
// compilar-estadio.ts:45 e compilar-lab.ts:57). Pega também Math['sin'] e o `**=`.
export function violacoes(texto: string): string[] {
  const fonte = ts.createSourceFile('x.ts', texto, ts.ScriptTarget.Latest, true);
  const erros: string[] = [];
  const linha = (n: ts.Node) => fonte.getLineAndCharacterOfPosition(n.getStart(fonte)).line + 1;
  const ehMath = (e: ts.Expression) => ts.isIdentifier(e) && e.text === 'Math';
  const visitar = (n: ts.Node): void => {
    if (ts.isPropertyAccessExpression(n) && ehMath(n.expression) && PROIBIDAS.has(n.name.text)) erros.push(`${linha(n)}: Math.${n.name.text}`);
    if (ts.isElementAccessExpression(n) && ehMath(n.expression) && ts.isStringLiteralLike(n.argumentExpression)
      && PROIBIDAS.has(n.argumentExpression.text)) erros.push(`${linha(n)}: Math.${n.argumentExpression.text}`);
    if (ts.isBinaryExpression(n) && (n.operatorToken.kind === K.AsteriskAsteriskToken || n.operatorToken.kind === K.AsteriskAsteriskEqualsToken)
      && !(ts.isNumericLiteral(n.right) && /^\d+$/.test(n.right.text))) erros.push(`${linha(n.operatorToken)}: ** ${n.right.getText(fonte)}`);
    ts.forEachChild(n, visitar);
  };
  visitar(fonte);
  return erros;
}

describe('sem transcendentais no laço', () => {
  it('o detector pega Math.sin, Math.hypot e ** 0.25, e deixa ** 2 e Math.sqrt', () => {
    expect(violacoes('const a = Math.sin(x) + Math.hypot(a, b) + y ** 0.25;')).toHaveLength(3);
    expect(violacoes('const a = Math.sqrt(x) + y ** 2; // Math.sin no comentário')).toHaveLength(0);
  });
  // claude---(troca-trig) o furo do scanner: entre dois template literals com `${}` o código sumia
  it('o detector vê o código entre template literals, Math[\'cos\'] e **=', () => {
    expect(violacoes('const s = `a ${x} b`;\nconst c = Math.cos(y);\nconst t = `${z}`;')).toEqual(['2: Math.cos']);
    expect(violacoes("const a = Math['sin'](x); b **= 0.5; const s = '** 0.5 Math.tan';")).toEqual(['1: Math.sin', '1: ** 0.5']);
  });
  for (const pasta of PASTAS) {
    it(`${pasta}: nenhuma`, () => {
      const erros = arquivos(join(RAIZ, pasta)).flatMap((a) => violacoes(readFileSync(a, 'utf8')).map((e) => `${a.slice(RAIZ.length)}:${e}`));
      expect(erros).toEqual([]);
    });
  }
});
