// claude---(content-teste-carregar-1b)
import { describe, it, expect } from 'vitest';
import { faixa, fonte } from '../../src/content/autoria.ts';
import { validarModulos } from '../../src/content/carregar.ts';
import { modulosMinimos } from './fixtures.ts';

const LF = '/data/parts/tips/lf.ts';
type Mod = { default: Record<string, unknown> };
const comTip = (campos: Record<string, unknown>) => {
  const m = modulosMinimos();
  m[LF] = { default: { ...(m[LF] as Mod).default, ...campos } };
  return validarModulos(m);
};
const errosDe = (d: { erros: string[] }, arquivo: string) => d.erros.filter((e) => e.startsWith(arquivo + ' → '));

// claude---(content-1b) rota das regras, materiais, raioFora e ponta solta
describe('validarModulos: dados do 1B', () => {
  const REGRAS = '/data/regras.ts';
  const regras = { pontosRingOut: 1, pontosSleepOut: 1, pontosParaVencer: 3 };

  it('sem data/regras.ts, Dados.regras é null; com ele, entra', () => {
    expect(validarModulos(modulosMinimos()).regras).toBeNull();
    const d = validarModulos({ ...modulosMinimos(), [REGRAS]: { default: regras } });
    expect(d.erros).toEqual([]);
    expect(d.regras).toEqual(regras);
  });

  it('regras: campo desconhecido, faltando e não inteiro são recusados com o campo no erro', () => {
    const d = validarModulos({ ...modulosMinimos(), [REGRAS]: { default: { ...regras, pontosExtra: 2 } } });
    expect(d.erros).toEqual(['data/regras.ts → pontosExtra: campo desconhecido']);
    expect(d.regras).toBeNull();
    const faltando = validarModulos({ ...modulosMinimos(), [REGRAS]: { default: { pontosRingOut: 1, pontosSleepOut: 1 } } });
    expect(faltando.erros[0]).toMatch(/^data\/regras\.ts → pontosParaVencer: /);
    const quebrado = validarModulos({ ...modulosMinimos(), [REGRAS]: { default: { ...regras, pontosRingOut: 0.5 } } });
    expect(quebrado.erros[0]).toMatch(/^data\/regras\.ts → pontosRingOut: /);
  });

  it('física sem um dos seis pares de materiais é recusada, e o erro cita o par', () => {
    const m = modulosMinimos();
    const fis = (m['/data/fisica.ts'] as Mod).default as { materiais: Record<string, unknown> };
    const { 'metal-plastico': _fora, ...resto } = fis.materiais;
    m['/data/fisica.ts'] = { default: { ...fis, materiais: resto } };
    const d = validarModulos(m);
    expect(d.fisica).toBeNull();
    expect(d.erros[0]).toMatch(/^data\/fisica\.ts → materiais\.metal-plastico: /);
  });

  it('par de materiais sem fonte ou com campo extra é recusado', () => {
    const m = modulosMinimos();
    const fis = (m['/data/fisica.ts'] as Mod).default as { materiais: Record<string, Record<string, unknown>> };
    const mat = fis.materiais['metal-metal']!;
    m['/data/fisica.ts'] = { default: { ...fis, materiais: { ...fis.materiais, 'metal-metal': { ...mat, atrito: { min: 0.2, max: 0.5 } } } } };
    expect(validarModulos(m).erros[0]).toMatch(/^data\/fisica\.ts → materiais\.metal-metal\.atrito\.fonte: /);
    m['/data/fisica.ts'] = { default: { ...fis, materiais: { ...fis.materiais, 'metal-metal': { ...mat, extra: 1 } } } };
    expect(validarModulos(m).erros).toEqual(['data/fisica.ts → materiais.metal-metal.extra: campo desconhecido']);
  });

  it('estádio sem margemFora é recusado', () => { // claude---(estadio-real)
    const m = modulosMinimos();
    const est = (m['/data/estadios/e1.ts'] as Mod).default;
    const { margemFora: _r, ...sem } = est;
    m['/data/estadios/e1.ts'] = { default: sem };
    const d = validarModulos(m);
    expect(d.estadios.size).toBe(0);
    expect(d.erros.some((e) => e.startsWith('data/estadios/e1.ts → margemFora: '))).toBe(true);
  });

  it('ponta solta aceita atritoInterno e raioInterno (faixas) e recusa valor sem fonte', () => {
    const f = fonte('estimativa', 'x');
    const ok = comTip({ solta: true, atritoInterno: faixa(0.05, 0.3, f), raioInterno: faixa(0.0005, 0.0015, f) });
    expect(ok.erros).toEqual([]);
    expect(ok.tips.get('lf')?.atritoInterno).toBeDefined();
    const ruim = comTip({ atritoInterno: { min: 0.05, max: 0.3 } });
    expect(errosDe(ruim, 'data/parts/tips/lf.ts')[0]).toMatch(/atritoInterno\.fonte: /);
  });
});
