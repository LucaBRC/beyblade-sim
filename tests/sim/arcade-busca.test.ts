// claude---(busca-familia) a atração pela forma da ponta (toggle arcade.atracao.familia, desligado): o padrão não muda; ligada, quem
// tem ponta de ataque vai ao outro e o stamina quase não sai do lugar
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../src/content/atributos-rodada.ts';
import { PESO_BUSCA } from '../../src/content/busca-familia.ts';
import { numerosArcade, regrasArcade } from '../../src/regras/arcade.ts';
import { atrair } from '../../src/regras/arcade-jogo.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { v } from '../../src/core/vec3.ts';
import { specTeste } from './apoio.ts';

const dados = await carregarDadosNode();
const P = 'storm-pegasus-105rf', L = 'flame-libra-t125es'; // borracha × afiada
const ligado = { ...dados, tuning: { ...dados.tuning, 'arcade.atracao.familia': 1 } };

/** Dois corpos parados a 10 cm um do outro, no eixo x. */
function par(): Corpo[] {
  return [0.05, -0.05].map((x) => { const c = criarCorpo(specTeste()); c.p = v(x, 0, 0); c.ativo = true; return c; });
}

describe('busca pela família da ponta', () => {
  it('desligada (o padrão): nada entra nas regras da rodada e o hash é o de antes', () => {
    expect(dados.tuning['arcade.atracao.familia']).toBe(0);
    const base = compilarArcade(dados);
    expect(base.buscaFamilia).toBeUndefined();
    const r = arcadeDaRodada(dados, base, [P, L]).regras;
    expect(r.buscaPorCorpo).toBeUndefined();
    expect(numerosArcade(regrasArcade({ ...r, buscaPorCorpo: undefined }))).toEqual(numerosArcade(r));
  });

  it('ligada: o peso de cada lado vem da forma da ponta e entra no hash (marcado com −17)', () => {
    const base = compilarArcade(ligado);
    expect(base.buscaFamilia).toBe(true);
    const r = arcadeDaRodada(ligado, base, [P, L]).regras;
    expect(r.buscaPorCorpo).toEqual([PESO_BUSCA.borracha, PESO_BUSCA.afiada]);
    expect(numerosArcade(r).slice(-3)).toEqual([-17, PESO_BUSCA.borracha, PESO_BUSCA.afiada]);
  });

  it('atrair: pesos 1 e 1 dão a conta de antes bit a bit; com 1 e 0 só o primeiro anda', () => {
    const a = par(), b = par(), c = par();
    atrair(a, regrasArcade({ atracao: 0.02 }), new Map(), 1 / 2000);
    atrair(b, regrasArcade({ atracao: 0.02, buscaPorCorpo: [1, 1] }), new Map(), 1 / 2000);
    expect(b.map((x) => x.v)).toEqual(a.map((x) => x.v));
    atrair(c, regrasArcade({ atracao: 0.02, buscaPorCorpo: [1, 0] }), new Map(), 1 / 2000);
    expect(c[0]!.v).toEqual(a[0]!.v);
    expect(c[1]!.v).toEqual(v(0, 0, 0));
  });

  it('validação: cada peso em [0, 2]', () => {
    expect(() => regrasArcade({ atracao: 0.02, buscaPorCorpo: [1, 3] })).toThrow('buscaPorCorpo');
    expect(() => regrasArcade({ atracao: 0.02, buscaPorCorpo: [-0.1, 1] })).toThrow('buscaPorCorpo');
  });
});
