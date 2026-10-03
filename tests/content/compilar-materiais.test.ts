// claude---(content-teste-compilar-materiais)
import { describe, it, expect } from 'vitest';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import { validarModulos } from '../../src/content/carregar.ts';
import type { ChavePar } from '../../src/sim/materiais.ts';
import { modulosMinimos } from './fixtures.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts'; // claude---(f2b-ligar)
import { comMacioLigado } from '../../src/tools/diag/f2b/ligar-macio.ts';
import { compilarArena } from '../../src/content/compilar-arena.ts';

const CHAVES: ChavePar[] = [
  'metal-metal', 'metal-plastico', 'metal-borracha', 'plastico-plastico', 'plastico-borracha', 'borracha-borracha',
];

describe('compilarMateriais', () => {
  it('as seis chaves, cada uma no ponto médio da faixa quando não há tuning', () => {
    const d = validarModulos(modulosMinimos());
    expect(d.erros).toEqual([]);
    const t = compilarMateriais(d);
    expect(Object.keys(t).sort()).toEqual([...CHAVES].sort());
    expect(t['metal-metal'].atrito).toBeCloseTo(0.35, 12);
    expect(t['metal-metal'].restituicao).toBeCloseTo(0.5, 12);
    expect(t['plastico-borracha'].atrito).toBeCloseTo(0.9, 12);
    expect(t['plastico-borracha'].restituicao).toBeCloseTo(0.25, 12);
  });

  it('o tuning fisica.materiais.<par>.atrito|restituicao vale; fora da faixa lança', () => {
    const d = validarModulos(modulosMinimos());
    d.tuning['fisica.materiais.metal-borracha.atrito'] = 1.0;
    d.tuning['fisica.materiais.metal-borracha.restituicao'] = 0.2;
    const t = compilarMateriais(d);
    expect(t['metal-borracha']).toEqual({ atrito: 1.0, restituicao: 0.2 });
    expect(t['metal-metal'].atrito).toBeCloseTo(0.35, 12);
    d.tuning['fisica.materiais.metal-borracha.atrito'] = 2;
    expect(() => compilarMateriais(d)).toThrow('fora da faixa');
  });

  it('sem data/fisica.ts lança', () => {
    const d = validarModulos(modulosMinimos());
    d.fisica = null;
    expect(() => compilarMateriais(d)).toThrow('data/fisica.ts');
  });

  // claude---(f2b-ligar)
  it('contato macio: só borracha × plástico e borracha × metal (e a borracha contra o estádio) levam a descrição; sem elasticidade, nenhum', async () => {
    const padrao = await carregarDadosNode();
    // desligado por padrão (contatoMacio.ligado = false): nenhum par macio, nem no estádio
    expect(Object.values(compilarMateriais(padrao)).some((p) => p.macio)).toBe(false);
    expect(compilarArena('bb10', padrao).contato.borracha.macio).toBeUndefined();
    const d = comMacioLigado(padrao);
    const t = compilarMateriais(d);
    const macios = (Object.keys(t) as ChavePar[]).filter((k) => t[k].macio).sort();
    expect(macios).toEqual(['metal-borracha', 'plastico-borracha']);
    // E* no meio das faixas: borracha 6,5 MPa, ν 0,495; ABS 2,95 GPa, ν 0,385
    const Ee = 1 / ((1 - 0.495 ** 2) / 6.5e6 + (1 - 0.385 ** 2) / 2.95e9);
    expect(t['plastico-borracha'].macio!.moduloEfetivo).toBeCloseTo(Ee, 3);
    const mac = t['plastico-borracha'].macio!;
    expect([mac.raio, mac.massa, mac.velocidade].map((x) => x.toPrecision(12))).toEqual([0.0065, 0.0125, 1.25].map((x) => x.toPrecision(12)));
    const arena = compilarArena('bb10', d);
    expect(arena.contato.borracha.macio).toEqual(t['plastico-borracha'].macio);
    expect(arena.contato.metal.macio).toBeUndefined();
    expect(arena.contato.plastico.macio).toBeUndefined();
    expect(Object.values(compilarMateriais(validarModulos(modulosMinimos()))).some((p) => p.macio)).toBe(false);
  });
});
