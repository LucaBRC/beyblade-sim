// claude---(janela-j)
// "Seu ajuste agora": só o que mudou do padrão do preset ativo, com o de → para e o reset por item. As chaves da J saem do EstadoJanela.
import { describe, it, expect } from 'vitest';
import { EM_TESTE, ligadoEm } from '../../src/tools/painel-arcade/em-teste.ts';
import { formatar } from '../../src/tools/painel-arcade/modelo.ts';
import { mudancasDaJ, todasMudancas } from '../../src/tools/painel-arcade/nova/seu-ajuste.ts';
import type { Mudanca } from '../../src/tools/painel-arcade/nova/seu-ajuste.ts';
import { textoDe } from '../../src/tools/painel-arcade/textos.ts';
import { botoes, doArcade, msgEstado, novoEstado, slider } from './janela-j-base.ts';

const AR = 'arcade.giro.ar';

describe('mudancasDaJ', () => {
  it('sem mexer em nada: lista vazia', () => {
    expect(mudancasDaJ(novoEstado())).toEqual([]);
  });

  it('um slider do Ajuste fino: nome em português, "Ajuste fino", de → para formatados como na tela', () => {
    const e = novoEstado(), s = slider(AR), novo = doArcade[AR]! + 0.1;
    e.mudar(AR, novo);
    expect(mudancasDaJ(e)).toEqual([{ chave: AR, nome: textoDe(AR).nome, onde: 'Ajuste fino', de: formatar(s, doArcade[AR]!), para: formatar(s, novo) }]);
  });

  it('um interruptor do Em teste: "Em teste", "desligado" → "ligado", com o nome do item', () => {
    const item = EM_TESTE.find((i) => !i.soNumero && !i.opcoes && botoes.some((s) => s.chave === i.chave) && !ligadoEm(i, doArcade[i.chave]))!;
    expect(item, 'algum interruptor do Em teste desligado por padrão').toBeDefined();
    const e = novoEstado();
    e.alternarEmTeste(item);
    expect(mudancasDaJ(e)).toEqual([{ chave: item.chave, nome: item.nome, onde: 'Em teste', de: 'desligado', para: 'ligado' }]);
  });

  it('a ordem é a dos sliders (a mesma da tela), não a da mexida', () => {
    const e = novoEstado(), a = botoes.findIndex((s) => s.chave === AR), outra = botoes.find((s, i) => i > a && s.chave.startsWith('arcade.giro.'))!;
    e.mudar(outra.chave, doArcade[outra.chave]! + 0.1);
    e.mudar(AR, doArcade[AR]! + 0.1);
    expect(mudancasDaJ(e).map((m) => m.chave)).toEqual([AR, outra.chave]);
  });

  it('voltar ao padrão tira da lista (o ↺ do item)', () => {
    const e = novoEstado();
    e.mudar(AR, doArcade[AR]! + 0.1);
    const ms = e.voltar([AR]);
    expect(ms).toContainEqual({ tipo: 'mudar', chave: AR, valor: doArcade[AR] });
    expect(mudancasDaJ(e)).toEqual([]);
  });

  it('chave que o preset não tem (desligada) não conta como mudança', () => {
    const e = novoEstado();
    e.mudar(AR, doArcade[AR]! + 0.1);
    e.receber(msgEstado({ desligados: [AR] }));
    expect(mudancasDaJ(e)).toEqual([]);
  });

  it('o padrão é o do preset ativo: no Realista a lista parte dos valores dele e o "de" é o valor dele', () => {
    const e = novoEstado();
    e.receber(msgEstado({ preset: 'realista' }));
    const realista = { ...e.padroes };
    e.receber(msgEstado({ preset: 'realista', valores: realista })); // a batalha devolve os valores do Realista
    expect(mudancasDaJ(e)).toEqual([]);
    const k = botoes.find((s) => Math.abs((realista[s.chave] ?? 0) - doArcade[s.chave]!) > 1e-9);
    if (k) { // o Realista tem valores próprios: pôr o valor do Arcade agora é uma mudança, de → para a partir do dele
      e.mudar(k.chave, doArcade[k.chave]!);
      const m = mudancasDaJ(e).find((x) => x.chave === k.chave)!;
      expect(m.de).toBe(formatar(k, realista[k.chave]!));
      expect(m.para).toBe(formatar(k, doArcade[k.chave]!));
    }
  });
});

describe('todasMudancas', () => {
  it('as da J primeiro, depois as da aba Dev', () => {
    const e = novoEstado();
    e.mudar(AR, doArcade[AR]! + 0.1);
    const dev: Mudanca = { chave: 'materiais.x', nome: 'x', onde: 'Dev', de: '1', para: '2' };
    expect(todasMudancas(e, [dev]).map((m) => m.chave)).toEqual([AR, 'materiais.x']);
    expect(todasMudancas(e, [])).toHaveLength(1);
  });
});
