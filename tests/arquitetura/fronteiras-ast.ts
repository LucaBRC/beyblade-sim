// claude---(fronteiras-docs)
// Extrai de um arquivo TS tudo o que cria dependência entre arquivos: import/export estático,
// import() e require(), import.meta.glob, new URL(..., import.meta.url) e /// <reference>.
// `alvo` é o texto literal (null quando é template com ${} ou variável: o verificador exige exceção).
import ts from 'typescript';

export type FormaDeDependencia = 'import' | 'import-dinamico' | 'glob' | 'url' | 'reference';

export interface Dependencia {
  forma: FormaDeDependencia;
  alvo: string | null;
}

function literal(n: ts.Node | undefined): string | null {
  return n && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) ? n.text : null;
}

const ehImportMeta = (n: ts.Node): boolean =>
  ts.isMetaProperty(n) && n.keywordToken === ts.SyntaxKind.ImportKeyword && n.name.text === 'meta';

const ehImportMetaUrl = (n: ts.Node | undefined): boolean =>
  !!n && ts.isPropertyAccessExpression(n) && ehImportMeta(n.expression) && n.name.text === 'url';

function ehImportMetaGlob(n: ts.Expression): boolean {
  return ts.isPropertyAccessExpression(n) && ehImportMeta(n.expression) && n.name.text === 'glob';
}

export function dependenciasDe(texto: string): Dependencia[] {
  const out: Dependencia[] = [];
  const fonte = ts.createSourceFile('x.ts', texto, ts.ScriptTarget.Latest, true);
  const ver = (n: ts.Node): void => {
    if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier) {
      out.push({ forma: 'import', alvo: literal(n.moduleSpecifier) });
    } else if (ts.isImportEqualsDeclaration(n) && ts.isExternalModuleReference(n.moduleReference)) {
      out.push({ forma: 'import', alvo: literal(n.moduleReference.expression) });
    } else if (ts.isImportTypeNode(n) && ts.isLiteralTypeNode(n.argument)) {
      out.push({ forma: 'import', alvo: literal(n.argument.literal) });
    } else if (ts.isCallExpression(n)) {
      const f = n.expression;
      if (f.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(f) && f.text === 'require')) {
        out.push({ forma: 'import-dinamico', alvo: literal(n.arguments[0]) });
      } else if (ehImportMetaGlob(f)) {
        const a = n.arguments[0];
        const padroes = a && ts.isArrayLiteralExpression(a) ? a.elements.map(literal) : [literal(a)];
        for (const p of padroes) out.push({ forma: 'glob', alvo: p });
      }
    } else if (ts.isNewExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'URL'
      && n.arguments && ehImportMetaUrl(n.arguments[1])) {
      out.push({ forma: 'url', alvo: literal(n.arguments[0]) });
    }
    ts.forEachChild(n, ver);
  };
  ver(fonte);
  const pre = ts.preProcessFile(texto, true, false);
  for (const r of pre.referencedFiles) out.push({ forma: 'reference', alvo: r.fileName });
  for (const r of pre.typeReferenceDirectives) out.push({ forma: 'reference', alvo: r.fileName });
  for (const r of pre.libReferenceDirectives) out.push({ forma: 'reference', alvo: r.fileName });
  return out;
}
