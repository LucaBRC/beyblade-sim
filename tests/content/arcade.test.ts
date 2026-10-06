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
  it('sem o arquivo, Dados.arcade é null; com ele, entra e compilarLancador lê fisica.lancadorRpm (que no dado real aponta para arcade.lancador.rpmMax)',
    () => {
    expect(validarModulos(modulosMinimos()).arcade).toBeNull();
    const dados = validarModulos({ ...modulosMinimos(), [ARCADE]: { default: arcade } });
    expect(dados.erros).toEqual([]);
    const l = compilarLancador(dados);
    expect(l).toEqual({ omegaMax: 500, forcaMin: 0.6, forcaMax: 1 });
    // claude---(fonte-unica) as fixtures, o arcade de teste e a reserva dão todos 500: aqui a fonte se distingue (fisica.lancadorRpm, não
    // arcade.lancador.rpmMax)
    const fis = { ...dados, fisica: { ...dados.fisica!, lancadorRpm: faixa(450, 650, d) } };
    expect(compilarLancador(fis).omegaMax).toBe(550);
    expect(omegaDoLancamento(l, 1)).toBe(500);
    expect(omegaDoLancamento(l, 0.8)).toBeCloseTo(400, 12);
    expect(omegaDoLancamento(l, 0.1)).toBeCloseTo(300, 12); // piso: forcaMin
    expect(omegaDoLancamento(l, 5)).toBe(500); // teto: forcaMax
  });

  it('campo desconhecido é recusado com o campo; forcaMin > forcaMax lança na compilação', () => {
    const com = (a: unknown) => validarModulos({ ...modulosMinimos(), [ARCADE]: { default: a } });
    expect(com({ ...arcade, extra: 1 }).erros).toEqual(['data/arcade.ts → extra: campo desconhecido']);
    const trocado = { lancador: { ...arcade.lancador, forcaMin: faixa(0.9, 0.9, d), forcaMax: faixa(0.5, 0.5, d) } };
    expect(() => compilarLancador(com(trocado))).toThrow(/forcaMin .* maior que forcaMax/);
  });

  it('dados reais: arcade carrega e o giro do lançador é bit a bit o de antes (faixaRpm 4000–5500)', async () => {
    const dados = await carregarDadosNode();
    expect(dados.erros).toEqual([]);
    const antes = resolver(faixaRpm(4000, 5500, fonte('wbo', 'x')), 'fisica.lancadorRpm', {});
    expect(compilarLancador(dados).omegaMax).toBe(antes);
    expect(resolver(dados.fisica!.lancadorRpm, 'fisica.lancadorRpm', dados.tuning)).toBe(antes);
  });
});
