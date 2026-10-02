// claude---(catalogo)
import { describe, it, expect } from 'vitest';
import { faixa, faixaRpm, fonte, num } from '../../src/content/autoria.ts';
import { observarResolucoes, resolver, validarModulos } from '../../src/content/carregar.ts';
import { compilarLancador, omegaDoLancamento } from '../../src/content/compilar-lancador.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { modulosMinimos } from './fixtures.ts';

const ARCADE = '/data/arcade.ts';
const d = fonte('design', 'teste');
const arcade = {
  estadio: { escala: num(1, fonte('dump-3ds', 'teste')) },
  lancador: { rpmMax: faixa(400, 600, d), forcaMin: faixa(0.3, 0.9, d), forcaMax: faixa(0.8, 1.2, d) },
};

describe('ouvinte do resolver', () => {
  it('vê (chave, efetivo) de Medida, faixa com meio e faixa com tuning; nulo desliga', () => {
    const vistos: [string, number][] = [];
    observarResolucoes((c, v) => vistos.push([c, v]));
    resolver(num(2, fonte('medicao', 'x')), 'a', {});
    resolver(faixa(1, 3, d), 'b', {});
    resolver(faixa(1, 3, d), 'c', { c: 1.5 });
    observarResolucoes(null);
    resolver(num(9, fonte('medicao', 'x')), 'z', {});
    expect(vistos).toEqual([['a', 2], ['b', 2], ['c', 1.5]]);
  });
});

describe('data/arcade.ts', () => {
  it('sem o arquivo, Dados.arcade é null; com ele, entra e compilarLancador lê a faixa', () => {
    expect(validarModulos(modulosMinimos()).arcade).toBeNull();
    const dados = validarModulos({ ...modulosMinimos(), [ARCADE]: { default: arcade } });
    expect(dados.erros).toEqual([]);
    const l = compilarLancador(dados);
    expect(l).toEqual({ omegaMax: 500, forcaMin: 0.6, forcaMax: 1 });
    expect(omegaDoLancamento(l, 1)).toBe(500);
    expect(omegaDoLancamento(l, 0.8)).toBeCloseTo(400, 12);
    expect(omegaDoLancamento(l, 0.1)).toBeCloseTo(300, 12); // piso: forcaMin
    expect(omegaDoLancamento(l, 5)).toBe(500); // teto: forcaMax
  });

  it('escala negativa e campo desconhecido são recusados com o campo', () => {
    const ruim = (a: unknown) => validarModulos({ ...modulosMinimos(), [ARCADE]: { default: a } }).erros;
    expect(ruim({ ...arcade, estadio: { escala: num(-1, fonte('dump-3ds', 'x')) } })).toEqual(['data/arcade.ts → estadio.escala.si: escala deve ser > 0']);
    expect(ruim({ ...arcade, extra: 1 })).toEqual(['data/arcade.ts → extra: campo desconhecido']);
  });

  it('dados reais: arcade carrega e o giro do lançador é bit a bit o de antes (faixaRpm 4000–5500)', async () => {
    const dados = await carregarDadosNode();
    expect(dados.erros).toEqual([]);
    const antes = resolver(faixaRpm(4000, 5500, fonte('wbo', 'x')), 'fisica.lancadorRpm', {});
    expect(compilarLancador(dados).omegaMax).toBe(antes);
    expect(resolver(dados.fisica!.lancadorRpm, 'fisica.lancadorRpm', dados.tuning)).toBe(antes);
    expect(dados.arcade!.estadio.escala).toEqual(dados.estadios.get('bb10')!.escala); // referência: mesmo número, sem cópia no arquivo
  });
});
