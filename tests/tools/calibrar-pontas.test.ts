// claude---(calibrar-pontas)
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { ALVOS } from '../../src/tools/calibrar/alvos.ts';
import { BEYS_POR_TIPO, TIPOS } from '../../src/tools/calibrar/alvos-pontas.ts';

describe('calibração: alvos das pontas', async () => {
  const dados = await carregarDadosNode();

  it('o tipo de cada bey nos alvos é o que data/beys declara', () => {
    for (const [tipo, beys] of Object.entries(BEYS_POR_TIPO)) {
      for (const bey of beys) expect((dados.beys.get(bey) as unknown as { tipo: string }).tipo, bey).toBe(tipo);
    }
  });

  it('cada alvo tem fonte, bey existente e faixa válida; nenhum bey repete a medida', () => {
    const vistos = new Set<string>();
    for (const a of ALVOS) {
      expect(dados.beys.has(a.bey), a.bey).toBe(true);
      expect(a.fonte.length, a.bey).toBeGreaterThan(10);
      expect(a.min).toBeLessThanOrEqual(a.max);
      const k = `${a.bey}/${a.medida}`;
      expect(vistos.has(k), k).toBe(false);
      vistos.add(k);
    }
  });

  it('as faixas dos tipos ficam ordenadas: ataque < equilíbrio < stamina < defesa (limite superior)', () => {
    expect(TIPOS.ataque.max).toBeLessThan(TIPOS.equilibrio.max);
    expect(TIPOS.equilibrio.max).toBeLessThan(TIPOS.stamina.max);
    expect(TIPOS.stamina.max).toBeLessThan(TIPOS.defesa.max);
  });

  it('toda ponta dos alvos tem atrito e raioGiro em faixa (calibráveis)', () => {
    for (const a of ALVOS) {
      const t = dados.tips.get(dados.beys.get(a.bey)!.pecas.tip) as unknown as Record<string, { min?: number }>;
      expect(t.atrito?.min, a.bey).toBeDefined();
      expect(t.raioGiro?.min, a.bey).toBeDefined();
    }
  });
});
