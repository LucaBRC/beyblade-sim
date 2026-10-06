// claude---(janela-j)
// Pedido do dono: as 3 paletas da seleção C escolhíveis pelo nome no Em teste (1 Neon ciano, 2 Brasa, 3 Galáxia), no lugar do número 1–3. Continua
// atrás do toggle arcade.selecao.layoutC (desligado) e o valor no catálogo segue 1 a 3.
import { describe, it, expect } from 'vitest';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import { mudancasDaJ } from '../../src/tools/painel-arcade/nova/seu-ajuste.ts';
import { botoes, doArcade, novoEstado, slider } from './janela-j-base.ts';

const LIGADO = 'arcade.selecao.layoutC', PALETA = 'arcade.selecao.paleta';
const item = EM_TESTE.find((i) => i.chave === LIGADO)!;

describe('paleta da seleção C com nome', () => {
  it('a linha da seleção C segue atrás do toggle (desligado) e a paleta segue ao lado dela', () => {
    expect(item.ligar).toBe(1);
    expect(item.numeros).toEqual([PALETA]);
    expect(doArcade[LIGADO]).toBe(0);
  });

  it('as 3 escolhas, com os nomes do dono, nos valores 1, 2 e 3', () => {
    const o = item.escolhas![PALETA]!;
    expect(o.map((x) => [x.valor, x.nome])).toEqual([[1, 'Neon ciano'], [2, 'Brasa'], [3, 'Galáxia']]);
    for (const x of o) expect(x.frase.length).toBeGreaterThan(3);
    for (const x of o) expect(x.frase, 'as 3 são escolha do dono; nenhuma é "as de hoje"').not.toMatch(/hoje/i);
  });

  it('cada escolha é um valor que o catálogo aceita (slider 1 a 3) e o padrão é uma delas', () => {
    expect(botoes.some((s) => s.chave === PALETA)).toBe(true);
    const s = slider(PALETA);
    expect([s.minSi, s.maxSi]).toEqual([1, 3]);
    for (const x of item.escolhas![PALETA]!) { expect(x.valor).toBeGreaterThanOrEqual(s.minSi); expect(x.valor).toBeLessThanOrEqual(s.maxSi); }
    expect([1, 2, 3]).toContain(doArcade[PALETA]);
  });

  it('só a paleta tem escolha nomeada; as outras entradas seguem como eram', () => {
    for (const i of EM_TESTE) if (i !== item) expect(i.escolhas, i.id).toBeUndefined();
  });

  it('"Seu ajuste agora" mostra o nome da paleta, não o número', () => {
    const e = novoEstado(), alvo = doArcade[PALETA] === 2 ? 3 : 2, nome = alvo === 2 ? 'Brasa' : 'Galáxia';
    const de = ({ 1: 'Neon ciano', 2: 'Brasa', 3: 'Galáxia' } as Record<number, string>)[doArcade[PALETA]!];
    e.mudar(PALETA, alvo);
    expect(mudancasDaJ(e).find((m) => m.chave === PALETA)).toMatchObject({ nome: expect.any(String), onde: 'Em teste', de, para: nome });
  });
});
