// claude---(painel)
import { describe, it, expect } from 'vitest';
import { reescreverTuning } from '../../src/tools/painel/tuning-texto.ts';

const TEXTO = [
  '// claude---(estadio-real)',
  '// comentário de cima: não mexer (estadios.bb10.crista.altura = 0.5)',
  'export default {',
  "  'estadios.bb10.crista.altura': 0.00212, // WBO (resumo da busca): 2,12 mm",
  '  "estadios.bb10.crista.largura": 0.006, // suposição de projeto',
  "  'fisica.arFormato': 2.5e-1,",
  '  semAspas: 3,',
  "  'estadios.bb10.cristaXaltura': 9,",
  "  'fisica.restituicao': 2.12 / 1000,",
  '};',
  '',
].join('\n');

const ok = (t: string, chave: string, v: number): string => {
  const r = reescreverTuning(t, chave, v);
  if (!r.ok) throw new Error(r.erro);
  return r.texto;
};

describe('reescreverTuning', () => {
  it('troca só o número da chave e preserva comentário de fim de linha, vírgula e o resto do arquivo', () => {
    const novo = ok(TEXTO, 'estadios.bb10.crista.altura', 0.0025);
    expect(novo).toBe(TEXTO.replace('0.00212, // WBO', '0.0025, // WBO'));
  });

  it('aceita aspas duplas, expoente e chave sem aspas', () => {
    expect(ok(TEXTO, 'estadios.bb10.crista.largura', 0.004)).toBe(TEXTO.replace('0.006,', '0.004,'));
    expect(ok(TEXTO, 'fisica.arFormato', 3)).toBe(TEXTO.replace('2.5e-1,', '3,'));
    expect(ok(TEXTO, 'semAspas', 4)).toBe(TEXTO.replace('semAspas: 3', 'semAspas: 4'));
  });

  it('o ponto da chave não é curinga e comentário não conta', () => {
    const novo = ok(TEXTO, 'estadios.bb10.cristaXaltura', 8);
    expect(novo).toContain("'estadios.bb10.cristaXaltura': 8,");
    expect(novo).toContain('0.00212');
    expect(reescreverTuning("// 'a.b': 1\nexport default {};\n", 'a.b', 2)).toMatchObject({ ok: false });
    expect(reescreverTuning("export default { 'aXb': 1 };\n", 'a.b', 2)).toMatchObject({ ok: false });
  });

  it('chave ausente é recusada, e o erro diz qual', () => {
    const r = reescreverTuning(TEXTO, 'estadios.bb10.nao.existe', 1);
    expect(r).toMatchObject({ ok: false });
    expect(r.ok ? '' : r.erro).toContain('estadios.bb10.nao.existe');
  });

  it('valor que não é literal numérico no arquivo é recusado (trocar o primeiro número corromperia a conta)', () => {
    expect(reescreverTuning(TEXTO, 'fisica.restituicao', 0.5)).toMatchObject({ ok: false });
  });

  it('valor não finito é recusado', () => {
    for (const v of [NaN, Infinity, -Infinity]) expect(reescreverTuning(TEXTO, 'semAspas', v)).toMatchObject({ ok: false });
  });

  it('chave só dentro de comentário de bloco é ausente; depois do fechamento do bloco volta a valer', () => {
    expect(reescreverTuning("/*\n  'a': 1,\n*/\nexport default {\n};\n", 'a', 2)).toMatchObject({ ok: false, ausente: true });
    expect(reescreverTuning("/* 'a': 1,\n  'a': 1,\n*/ // fim\nexport default {\n  'a': 5,\n};\n", 'a', 2)).toMatchObject({ ok: true });
    expect(reescreverTuning("// /* só no comentário de linha\nexport default {\n  'a': 5,\n};\n", 'a', 2)).toMatchObject({ ok: true });
  });

  it('chave repetida no arquivo é recusada (ambígua)', () => {
    expect(reescreverTuning("export default {\n 'a': 1,\n 'a': 2,\n};\n", 'a', 3)).toMatchObject({ ok: false });
  });

  it('preserva CRLF byte a byte e escreve notação válida para número pequeno', () => {
    const crlf = TEXTO.replace(/\n/g, '\r\n');
    const novo = ok(crlf, 'estadios.bb10.crista.altura', 5e-7);
    expect(novo).toBe(crlf.replace('0.00212,', '5e-7,'));
    expect(novo.split('\r\n').length).toBe(crlf.split('\r\n').length);
  });

  it('o resultado ainda é um módulo que se lê: o valor novo sai por JS', () => {
    const novo = ok(TEXTO, 'fisica.arFormato', 1.234567890123);
    const corpo = novo.replace('export default', 'return').replace('2.12 / 1000', '0');
    expect(new Function(corpo)()['fisica.arFormato']).toBe(1.234567890123);
  });
});
