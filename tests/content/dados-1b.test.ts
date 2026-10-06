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

  // claude---(tirar-ponta-solta) a ponta solta saiu (decisão do dono, 06-10-2026): a spec da ES não tem mais os campos do eixo
  it('Flame Libra T125ES compila sem solta, atritoInterno e raioInterno', () => {
    const p = compilarBey('flame-libra-t125es', dados).ponta as unknown as Record<string, unknown>;
    expect(p.atrito).toBeGreaterThan(0);
    for (const k of ['solta', 'atritoInterno', 'raioInterno']) expect(k in p).toBe(false);
  });

  // claude---(tirar-ponta-solta) o bônus de E do v3 virou dado de design: a mesma expressão de antes, bit a bit (ES: μi 0,175; EWD/BD: 0,055)
  it('estabilidadeLivre das pontas que eram soltas = 0,60/(1+(μi/0,08)²) de antes; as outras não têm', () => {
    const el = (id: string) => (compilarBey(id, dados).ponta as { estabilidadeLivre?: number }).estabilidadeLivre;
    expect(el('flame-libra-t125es')).toBe(0.60 / (1 + (0.175 / 0.08) ** 2));
    expect(el('evil-befall-uw145ewd')).toBe(0.60 / (1 + (0.055 / 0.08) ** 2));
    expect(el('phantom-orion-b-d')).toBe(0.60 / (1 + (0.055 / 0.08) ** 2));
    expect(el('scythe-kronos-t125eds')).toBe(0.60 / (1 + (0.175 / 0.08) ** 2));
    expect(el('storm-pegasus-105rf')).toBeUndefined();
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
