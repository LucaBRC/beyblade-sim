// claude---(arcade-choque)
import { describe, it, expect } from 'vitest';
import { faixa, fonte } from '../../src/content/autoria.ts';
import { validarModulos } from '../../src/content/carregar.ts';
import { ARCADE_NEUTRO, comArcade, compilarArcade } from '../../src/content/compilar-arcade.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { modulosMinimos } from './fixtures.ts';

const d = fonte('design', 'teste');
const lancador = { rpmMax: faixa(400, 600, d), forcaMin: faixa(0.3, 0.9, d), forcaMax: faixa(0.8, 1.2, d) };
const comArcadeTs = (a: unknown) => validarModulos({ ...modulosMinimos(), '/data/arcade.ts': { default: a } });

describe('camada arcade da batalha (compilar-arcade.ts)', () => {
  it('sem data/arcade.ts, ou sem os campos: neutro (a física pura)', () => {
    expect(compilarArcade(validarModulos(modulosMinimos()))).toBe(ARCADE_NEUTRO);
    expect(compilarArcade(comArcadeTs({ lancador }))).toEqual(ARCADE_NEUTRO);
  });

  it('com os campos: o meio da faixa, ou o tuning', () => {
    const dados = comArcadeTs({ lancador, choque: { forca: faixa(20, 60, d) }, giro: { ar: faixa(0.2, 1, d) } });
    expect(dados.erros).toEqual([]);
    expect(compilarArcade(dados)).toEqual({ regras: { forcaChoque: 40, giroPonta: null, giroPancada: null, firmeza: null, tracaoPonta: null }, escalaAr: 0.6, velocidade: 1 });
    const comTuning = { ...dados, tuning: { 'arcade.choque.forca': 25, 'arcade.giro.ar': 0.5 } };
    expect(compilarArcade(comTuning)).toEqual({ regras: { forcaChoque: 25, giroPonta: null, giroPancada: null, firmeza: null, tracaoPonta: null }, escalaAr: 0.5, velocidade: 1 });
  });

  it('claude---(arcade-feel) velocidade do jogo: o tuning, o meio da faixa, ou 1 (neutro)', async () => {
    expect(ARCADE_NEUTRO.velocidade).toBe(1);
    expect(compilarArcade(comArcadeTs({ lancador })).velocidade).toBe(1);
    const dados = comArcadeTs({ lancador, jogo: { velocidade: faixa(1, 1.5, d) } });
    expect(dados.erros).toEqual([]);
    expect(compilarArcade(dados).velocidade).toBe(1.25);
    expect(compilarArcade({ ...dados, tuning: { 'arcade.jogo.velocidade': 1.4 } }).velocidade).toBe(1.4);
    const reais = await carregarDadosNode();
    expect(compilarArcade(reais).velocidade).toBe(reais.tuning['arcade.jogo.velocidade']);
  });

  it('comArcade escala só o ar (escala 1 devolve o mesmo objeto)', async () => {
    const dados = await carregarDadosNode();
    const spec = compilarBey('rock-leone-145wb', dados);
    expect(comArcade(spec, ARCADE_NEUTRO)).toBe(spec);
    const meio = comArcade(spec, { regras: { forcaChoque: null, giroPonta: null, giroPancada: null, firmeza: null, tracaoPonta: null }, escalaAr: 0.5, velocidade: 1 });
    expect(meio.ar.c).toBe(spec.ar.c * 0.5);
    expect({ ...meio, ar: spec.ar }).toEqual(spec);
  });
});
