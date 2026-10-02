// claude---(pilha-assento)
// Contrato do perfil por célula (topo e fundo) que o pipeline grava junto da geometria.
import { describe, it, expect } from 'vitest';
import { validarModulos } from '../../src/content/carregar.ts';
import type { PerfilGerado } from '../../src/content/formatos-gerados.ts';
import { modulosMinimos } from './fixtures.ts';

type Mod = { default: Record<string, unknown> };
const b64 = (valores: number[]): string => {
  const bytes = new Uint8Array(valores.length * 2);
  const v = new DataView(bytes.buffer);
  valores.forEach((x, i) => v.setUint16(2 * i, x, true));
  return Buffer.from(bytes).toString('base64');
};
/** 2 × 3 células, uma vazia */
const perfil = (): PerfilGerado => ({
  passoMm: 0.25, i0: -1, j0: -2, nx: 2, nz: 3, baseMm: -0.5, unidadeMm: 0.001,
  topo: b64([1000, 1200, 65535, 900, 800, 700]), fundo: b64([0, 10, 65535, 20, 30, 40]),
});
const comPerfil = (p: unknown) => {
  const m = modulosMinimos();
  const geo = (m['/data/geometria/g-tip.gerado.ts'] as Mod).default;
  m['/data/geometria/g-tip.gerado.ts'] = { default: { ...geo, perfil: p } };
  return validarModulos(m);
};

describe('Geometria.perfil', () => {
  it('perfil válido entra na geometria', () => {
    const d = comPerfil(perfil());
    expect(d.erros).toEqual([]);
    expect(d.geometrias.get('g-tip')!.perfil).toEqual(perfil());
  });

  it('base64 com tamanho diferente de nx·nz·2 bytes é recusado, apontando o campo', () => {
    const d = comPerfil({ ...perfil(), fundo: b64([0, 1, 2]) });
    expect(d.erros.some((e) => e.startsWith('data/geometria/g-tip.gerado.ts → perfil.fundo: '))).toBe(true);
  });

  it('campo desconhecido, índice não inteiro e passo não positivo são recusados', () => {
    expect(comPerfil({ ...perfil(), extra: 1 }).erros.some((e) => e.includes('perfil.extra'))).toBe(true);
    expect(comPerfil({ ...perfil(), i0: 0.5 }).erros.some((e) => e.includes('perfil.i0'))).toBe(true);
    expect(comPerfil({ ...perfil(), passoMm: 0 }).erros.some((e) => e.includes('perfil.passoMm'))).toBe(true);
  });

  it('geometria sem perfil continua válida (as fixtures de cilindro)', () => {
    expect(validarModulos(modulosMinimos()).erros).toEqual([]);
  });
});
