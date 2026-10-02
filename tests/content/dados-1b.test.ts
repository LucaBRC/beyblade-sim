// claude---(content-teste-dados-1b)
// Dados reais do 1B: ponta ES solta, materiais, regras e raioFora.
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');

describe('dados reais do 1B', () => {
  let dados: Dados;
  beforeAll(async () => {
    dados = await carregarDadosNode(raiz);
    expect(dados.erros).toEqual([]);
  });

  it('Flame Libra T125ES compila com ponta solta, atritoInterno e raioInterno', () => {
    const s = compilarBey('flame-libra-t125es', dados);
    expect(s.ponta.solta).toBe(true);
    expect(s.ponta.atritoInterno).toBeCloseTo((0.05 + 0.3) / 2, 12);
    expect(s.ponta.raioInterno).toBeCloseTo(0.001, 12); // meio de 0,5–1,5 mm
  });

  it('as outras pontas continuam presas', () => {
    for (const id of ['storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 'rock-leone-145wb']) {
      const p = compilarBey(id, dados).ponta;
      expect([p.solta, p.atritoInterno, p.raioInterno]).toEqual([false, 0, 0]);
    }
  });

  it('regras do WBO: 1 ponto por ring-out e por sleep-out, 3 para vencer', () => {
    expect(dados.regras).toEqual({ pontosRingOut: 1, pontosSleepOut: 1, pontosParaVencer: 3 });
  });

  // claude---(estadio-real) o raioFora deixou de ser um número do dado: vem da parede medida + margemFora
  it('o BB-10 tem margemFora de 2,8 a 10 mm (meio = 6,4 mm, como o 185 mm antigo)', () => {
    const m = dados.estadios.get('bb10')!.margemFora;
    expect([m.min, m.max]).toEqual([0.0028, 0.01]);
  });

  it('materiais: as faixas do plano (metal-metal, plástico-plástico, pares com borracha, metal-plástico)', () => {
    const m = dados.fisica!.materiais;
    const faixa = (v: { min: number; max: number } | { si: number }) => ('si' in v ? [v.si, v.si] : [v.min, v.max]);
    expect(faixa(m['metal-metal'].atrito)).toEqual([0.2, 0.5]);
    expect(faixa(m['metal-metal'].restituicao)).toEqual([0.3, 0.7]);
    expect(faixa(m['plastico-plastico'].atrito)).toEqual([0.25, 0.5]);
    expect(faixa(m['plastico-plastico'].restituicao)).toEqual([0.3, 0.6]);
    expect(faixa(m['metal-plastico'].atrito)).toEqual([0.2, 0.45]);
    expect(faixa(m['metal-plastico'].restituicao)).toEqual([0.3, 0.6]);
    for (const par of ['metal-borracha', 'plastico-borracha', 'borracha-borracha'] as const) {
      expect(faixa(m[par].atrito)).toEqual([0.6, 1.2]);
      expect(faixa(m[par].restituicao)).toEqual([0.1, 0.4]);
    }
    const t = compilarMateriais(dados);
    expect(t['metal-borracha'].atrito).toBeCloseTo(0.9, 12);
  });
});
