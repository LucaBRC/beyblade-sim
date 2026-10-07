// claude---(janela-j)
// O pedido do dono para o ring-out: o "Coice base do choque" (arcade.atributos.coiceBase, 1 = desligado, até 5) no Em teste da J, como número, com a
// velocidade mínima e o rearme ao lado. Em teste na J de hoje e na nova; fora dos Extras da nova (não repete).
import { describe, it, expect } from 'vitest';
import { EM_TESTE, ligadoEm } from '../../src/tools/painel-arcade/em-teste.ts';
import { GRUPOS_AVANCADO } from '../../src/tools/painel-arcade/categorias.ts';
import { quantosExtras } from '../../src/tools/painel-arcade/nova/aba-extras.ts';
import { mudancasDaJ } from '../../src/tools/painel-arcade/nova/seu-ajuste.ts';
import { curtaDe, textoDe, TEXTOS } from '../../src/tools/painel-arcade/textos.ts';
import { botoes, doArcade, novoEstado, slider } from './janela-j-base.ts';

const BASE = 'arcade.atributos.coiceBase', VMIN = 'arcade.atributos.coiceVmin', REARME = 'arcade.atributos.coiceRearme';
const item = EM_TESTE.find((i) => i.chave === BASE)!;

describe('coice base no Em teste', () => {
  // claude---(opcoes-j) a linha irmã (o coice por ATK e DEF) saiu: o coice base fica sozinho
  it('é uma entrada só-número do grupo "atributos", com a velocidade mínima e o rearme ao lado', () => {
    expect(item).toBeDefined();
    expect(item.soNumero).toBe(true);
    expect(item.grupo).toBe('atributos');
    expect(item.numeros).toEqual([VMIN, REARME]);
    expect(EM_TESTE.some((i) => i.id === 'coice-atributos')).toBe(false);
  });

  it('o texto para o dono diz "mais alto = mais ring-out" e que 1 é desligado', () => {
    expect(item.frase).toContain('Mais alto = mais ring-out');
    expect(item.frase).toContain('1 = desligado');
    expect(item.frase).not.toContain('5 = o máximo'); // o slider vai além da faixa medida (configs-livres)
  });

  it('o interruptor da linha desliga em 1 (não em 0) e liga em um valor acima de 1', () => {
    const e = novoEstado();
    expect(e.alternarEmTeste(item)[0]).toMatchObject({ tipo: 'mudar', chave: BASE });
    expect(e.valores[BASE]).toBeGreaterThan(1);
    expect(ligadoEm(item, e.valores[BASE])).toBe(true);
    expect(e.alternarEmTeste(item)[0]).toEqual({ tipo: 'mudar', chave: BASE, valor: 1 });
    expect(e.valores[BASE]).toBe(1);
    expect(ligadoEm(item, e.valores[BASE])).toBe(false);
  });

  it('os outros itens seguem desligando em 0', () => {
    const e = novoEstado(), irma = EM_TESTE.find((i) => i.id === 'investida')!;
    e.alternarEmTeste(irma); e.alternarEmTeste(irma);
    expect(e.valores[irma.chave]).toBe(0);
  });

  it('as três chaves são sliders da J; o coice base vai de 1 a 5 e o padrão (1) é "desligado"', () => {
    for (const k of [BASE, VMIN, REARME]) expect(botoes.some((s) => s.chave === k), k).toBe(true);
    expect(slider(BASE).minSi).toBe(1);
    expect(slider(BASE).maxSi).toBe(5);
    expect(doArcade[BASE]).toBe(1);
    for (const k of [BASE, VMIN, REARME]) {
      expect(TEXTOS[k], k).toBeDefined();
      expect(curtaDe(k).length, k).toBeGreaterThan(20);
      expect(textoDe(k).nome).not.toContain('.');
    }
  });

  it('ligado é qualquer valor acima de 1 (1 = desligado), não "acima de 0"', () => {
    expect(ligadoEm(item, 1)).toBe(false);
    expect(ligadoEm(item, undefined)).toBe(false);
    expect(ligadoEm(item, 1.0000000001)).toBe(false);
    expect(ligadoEm(item, 2)).toBe(true);
    expect(ligadoEm(item, 5)).toBe(true);
  });

  it('a regra de antes segue igual para os outros itens (interruptor 0/1 e graduado)', () => {
    // claude---(opcoes-j) o graduado de exemplo era o coice por ATK e DEF (saiu); o Equilíbrio (liga em 20) faz o mesmo papel
    const investida = EM_TESTE.find((i) => i.id === 'investida')!, irma = EM_TESTE.find((i) => i.id === 'equilibrio-massa')!;
    expect([ligadoEm(investida, 0), ligadoEm(investida, 1), ligadoEm(irma, 0), ligadoEm(irma, 0.5)]).toEqual([false, true, false, true]);
  });

  it('"Seu ajuste agora": mexer nele aparece em "Em teste", com o nome do item e o valor, não "ligado"', () => {
    const e = novoEstado();
    e.mudar(BASE, 3);
    const m = mudancasDaJ(e).find((x) => x.chave === BASE)!;
    expect(m).toMatchObject({ nome: 'Coice base do choque', onde: 'Em teste' });
    expect(m.para).not.toBe('ligado');
    expect(m.de).not.toBe(m.para);
  });

  it('a aba Extras da J nova não repete o coice (são só os da lista curada da J)', () => {
    const lista = GRUPOS_AVANCADO.flatMap((g) => g.chaves);
    for (const k of [BASE, VMIN, REARME]) expect(lista).not.toContain(k);
    expect(quantosExtras(novoEstado())).toBe(lista.filter((k) => botoes.some((s) => s.chave === k)).length);
  });
});
