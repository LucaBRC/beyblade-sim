// claude---(modos-malhas)
// O glb de cada modo com malha própria (pipeline/modelos-modos.ts): todo modo com geometriaDaRoda ou giroDaRoda de um bey com glb pronto tem
// a entrada (o nome que a visão pede é <bey>--<modo>, src/tools/visao/modelo-do-modo.ts), e cada glb do acervo entra na pilha como o de fábrica.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACERVO } from '../../pipeline/fontes.ts';
import { lerGlb, raizes } from '../../pipeline/glb.ts';
import { MODELOS_DE_MODO } from '../../pipeline/modelos-modos.ts';
import { MODELOS_PRONTOS, glbNaPilha } from '../../pipeline/modelos-prontos.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { modeloDoModo } from '../../src/tools/visao/modelo-do-modo.ts';

/** Sem glb de modo, declarado: o glb dele sai do dump (fora de MODELOS_PRONTOS) e cai no de fábrica. */
const SEM_GLB_DE_MODO = new Set(['fang-leone-w105r2f']);

describe('glb de modo: a tabela casa com os modos', () => {
  it('todo modo com malha própria tem o glb; toda entrada é um modo com malha própria de um bey com glb pronto', async () => {
    const dados = await carregarDadosNode(), faltam: string[] = [], sobram: string[] = [];
    for (const [id, bey] of dados.beys) {
      for (const m of bey.modos ?? []) {
        if (modeloDoModo(dados, id, m.id) !== null && !MODELOS_DE_MODO[id]?.[m.id] && !SEM_GLB_DE_MODO.has(id)) faltam.push(`${id}--${m.id}`);
      }
    }
    for (const [id, modos] of Object.entries(MODELOS_DE_MODO)) {
      if (!MODELOS_PRONTOS[id]) sobram.push(`${id} (sem glb pronto)`);
      for (const m of Object.keys(modos)) if (modeloDoModo(dados, id, m) === null) sobram.push(`${id}--${m}`);
    }
    expect(faltam).toEqual([]);
    expect(sobram).toEqual([]);
  });
});

describe.skipIf(!existsSync(ACERVO))('glb de modo do acervo na pilha', () => {
  for (const [id, modos] of Object.entries(MODELOS_DE_MODO)) {
    for (const [modo, rel] of Object.entries(modos)) {
      it(`${id}--${modo}: existe e tem os nós raiz e a translação do glb de fábrica`, () => {
        expect(existsSync(join(ACERVO, rel)), rel).toBe(true);
        const nos = raizes(lerGlb(glbNaPilha(id, rel)).json), fab = raizes(lerGlb(glbNaPilha(id)).json);
        expect([...nos.keys()].sort()).toEqual([...fab.keys()].sort());
        for (const [p, no] of nos) expect(no.translation, p).toEqual(fab.get(p)!.translation);
      });
    }
  }
});
