// claude---(oficina-tela)
// O toggle da Oficina (`arcade.oficina.ligado`): ligado por padrão (06-10-2026), no catálogo e no Em teste da janela J, e o canal o leva
// ao F1 em qualquer preset (não é do arcade da rodada: a Física pura e o Realista não o travam nem o desviam).
import { describe, expect, it } from 'vitest';
import { oficinaLigada } from '../../src/content/oficina-ligada.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import { CanalArcade } from '../../src/tools/visao/canal-arcade.ts';
import type { PainelDoCanal } from '../../src/tools/visao/canal-arcade.ts';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados); // claude---(testes-camadas) o catálogo uma vez por arquivo (compilar os beys custa ~3 s)
const CHAVE = 'arcade.oficina.ligado';

describe('toggle da Oficina', () => {
  it('ligado no tuning de data/; desligado com 0; no catálogo (bloco arcade, usado) e no Em teste', () => {
    expect(oficinaLigada(dados)).toBe(true); // claude---(configs-livres)
    expect(oficinaLigada({ ...dados, tuning: { ...dados.tuning, [CHAVE]: 0 } })).toBe(false);
    expect(oficinaLigada({ ...dados, arcade: null })).toBe(false);
    expect(listarParametros(dados).find((p) => p.chave === CHAVE)).toMatchObject({ bloco: 'arcade', valor: 1, usada: true });
    expect(EM_TESTE.find((i) => i.chave === CHAVE)?.ligar).toBe(1);
  });

  it('a janela J liga pelo F1 na Física pura e no Realista (sem trava)', async () => {
    const noF1 = new Map<string, number>();
    const painel: PainelDoCanal = {
      mudar: (k, v) => { noF1.set(k, v); return true; }, valorDe: (k) => noF1.get(k) ?? 0, alterada: (k) => noF1.has(k), salvar: async () => '',
      digitando: () => false
    };
    const enviadas: unknown[] = [];
    const c = new CanalArcade({ painel, ids: [...dados.beys.keys()].sort(), indices: [0, 1], lancar: () => {}, semente: () => 1, replay: () => false },
      dados, { postMessage: (m) => enviadas.push(m), onmessage: null }, null, catalogo);
    for (const preset of ['pura', 'realista'] as const) {
      noF1.clear();
      await c.tratar(P.preset(preset));
      await c.tratar(P.mudar(CHAVE, 1));
      expect(noF1.get(CHAVE), preset).toBe(1);
      const e = P.lerMensagem(enviadas.at(-1));
      if (e?.tipo === 'estado') expect(e.desligados).not.toContain(CHAVE);
    }
  });
});
