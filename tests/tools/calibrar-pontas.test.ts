// claude---(calibrar-pontas)
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { ALVOS, TETO_SOLO } from '../../src/tools/calibrar/alvos.ts';
import { FAMILIAS, PONTAS } from '../../src/tools/calibrar/alvos-pontas.ts';

describe('calibração: alvos por ponta', async () => {
  const dados = await carregarDadosNode();

  it('toda ponta do jogo tem família, e o bey que a mede usa essa ponta', () => {
    // claude---(juntar-6) so as pontas que algum bey usa: a peca solta da Oficina nao tem bey que a meca
    const usadas = new Set([...dados.beys.values()].map((b) => b.pecas.tip));
    expect(Object.keys(PONTAS).sort()).toEqual([...dados.tips.keys()].filter((t) => usadas.has(t)).sort());
    for (const [ponta, { bey }] of Object.entries(PONTAS)) expect(dados.beys.get(bey)?.pecas.tip, bey).toBe(ponta);
  });

  it('o bey de cada ponta é o de referência ou o primeiro em ordem alfabética', () => {
    // claude---(metal-d) storm-aquario-m145q: referência fixa da Q (o poison-scorpio-m145q, primeiro em ordem alfabética, tem hR ±1,0 mm)
    // claude---(hybrid-regra) grand-cetus-t125rs: referência fixa da RS (o counter-tempo-130rs, primeiro em ordem alfabética, entrou depois: um bey novo não
    // move a calibração de uma ponta). claude---(pacote-no-portao) não é por ser estimado: o grand-cetus-t125rs também é
    const referencia = new Set([
      'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 'rock-leone-145wb', 'flame-libra-t125es', 'storm-aquario-m145q', 'grand-cetus-t125rs',
    ]);
    for (const [ponta, { bey }] of Object.entries(PONTAS)) {
      if (referencia.has(bey)) continue;
      const daPonta = [...dados.beys.keys()].filter((b) => dados.beys.get(b)!.pecas.tip === ponta).sort();
      expect(bey, ponta).toBe(daPonta[0]);
    }
  });

  it('a stamina gira mais que a bola (decisão do dono) e o teto do solo fica acima de toda faixa', () => {
    expect(FAMILIAS.stamina.min).toBeGreaterThanOrEqual(FAMILIAS.bola.max);
    for (const f of Object.values(FAMILIAS)) expect(f.max).toBeLessThan(TETO_SOLO);
  });

  it('cada alvo tem fonte, bey existente e faixa válida; nenhum bey repete a medida; toda ponta tem raioGiro em faixa', () => {
    const vistos = new Set<string>();
    for (const a of ALVOS) {
      expect(dados.beys.has(a.bey), a.bey).toBe(true);
      expect(a.fonte.length, a.bey).toBeGreaterThan(10);
      expect(a.min).toBeLessThanOrEqual(a.max);
      const k = `${a.bey}/${a.medida}`;
      expect(vistos.has(k), k).toBe(false);
      vistos.add(k);
      const t = dados.tips.get(dados.beys.get(a.bey)!.pecas.tip) as unknown as Record<string, { min?: number }>;
      expect(t.raioGiro?.min, a.bey).toBeDefined();
    }
  });
});
