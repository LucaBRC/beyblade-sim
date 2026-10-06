// claude---(janela-j) claude---(selecao-c-padrao)
// Pedido do dono: as 3 paletas da seleção escolhíveis pelo nome no Em teste (1 Neon ciano, 2 Brasa, 3 Galáxia). Com o layout C como única tela não há
// mais o interruptor "Seleção no layout C": a paleta é uma escolha com nome (o modelo `opcoes`, o mesmo do cenário), sem número solto.
import { describe, it, expect } from 'vitest';
import { EM_TESTE, ligadoEm } from '../../src/tools/painel-arcade/em-teste.ts';
import { mudancasDaJ } from '../../src/tools/painel-arcade/nova/seu-ajuste.ts';
import { botoes, doArcade, novoEstado, slider } from './janela-j-base.ts';

const PALETA = 'arcade.selecao.paleta';
const item = EM_TESTE.find((i) => i.chave === PALETA)!;

describe('paleta da seleção com nome', () => {
  it('é uma escolha do Em teste (opcoes), sem toggle da tela e sem número solto', () => {
    expect(item.opcoes).toBeDefined();
    expect(item.soNumero).toBeUndefined();
    expect(item.numeros).toBeUndefined();
    expect(EM_TESTE.some((i) => i.chave === 'arcade.selecao.layoutC')).toBe(false);
    expect(botoes.some((s) => s.chave === 'arcade.selecao.layoutC')).toBe(false);
  });

  it('as 3 escolhas, com os nomes do dono, nos valores 1, 2 e 3; nenhuma frase é "as de hoje"', () => {
    const o = item.opcoes!;
    expect(o.map((x) => [x.valor, x.nome])).toEqual([[1, 'Neon ciano'], [2, 'Brasa'], [3, 'Galáxia']]);
    for (const x of o) { expect(x.frase.length).toBeGreaterThan(3); expect(x.frase).not.toMatch(/hoje/i); }
  });

  it('cada escolha é um valor que o catálogo aceita (slider 1 a 3) e o padrão é uma delas', () => {
    expect(botoes.some((s) => s.chave === PALETA)).toBe(true);
    const s = slider(PALETA);
    expect([s.minSi, s.maxSi]).toEqual([1, 3]);
    for (const x of item.opcoes!) { expect(x.valor).toBeGreaterThanOrEqual(s.minSi); expect(x.valor).toBeLessThanOrEqual(s.maxSi); }
    expect([1, 2, 3]).toContain(doArcade[PALETA]);
  });

  it('o Neon ciano (padrão) não conta como "ligado" no Em teste; Brasa e Galáxia contam', () => {
    expect(ligadoEm(item, 1)).toBe(false);
    expect(ligadoEm(item, 2)).toBe(true);
    expect(ligadoEm(item, 3)).toBe(true);
  });

  it('"Seu ajuste agora" mostra o nome da paleta, não o número', () => {
    const e = novoEstado(), alvo = doArcade[PALETA] === 2 ? 3 : 2, nome = alvo === 2 ? 'Brasa' : 'Galáxia';
    const de = ({ 1: 'Neon ciano', 2: 'Brasa', 3: 'Galáxia' } as Record<number, string>)[doArcade[PALETA]!];
    e.mudar(PALETA, alvo);
    expect(mudancasDaJ(e).find((m) => m.chave === PALETA)).toMatchObject({ nome: item.nome, onde: 'Em teste', de, para: nome });
  });
});
