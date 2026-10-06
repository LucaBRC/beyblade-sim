// claude---(fonte-unica) o giro do lançador tem uma fonte só, e as duas `comandosDeLancamento` (bancada e tela) coincidem no caso comum
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { GIRO_LANCADOR_RESERVA, compilarLancador, giroDoLancador } from '../../src/content/compilar-lancador.ts';
import { resolver } from '../../src/content/carregar.ts';
import { criarPrng } from '../../src/core/prng.ts';
import { criarBancada, comandosDeLancamento as daBancada } from '../../src/tools/bancada/duelo.ts';
import { criarContexto } from '../../src/tools/visao/batalha.ts';
import { comandosDeLancamento as daTela } from '../../src/tools/visao/forca-rodada.ts';

const dados = await carregarDadosNode();

describe('giro do lançador: fonte única (compilar-lancador.ts)', () => {
  // src/tools/bancada/duelo.ts está na trava de fidelidade (trava.json): mexer nele pede commit próprio + npm run trava:fidelidade. Ele ainda resolve
  // fisica.lancadorRpm por conta própria (sem reserva: lança erro sem data/fisica.ts); este teste garante que dá o mesmo número.
  it('é o fisica.lancadorRpm resolvido; a bancada, o contexto da tela e o lançador do arcade leem o mesmo número', () => {
    const esperado = resolver(dados.fisica!.lancadorRpm, 'fisica.lancadorRpm', dados.tuning);
    expect(giroDoLancador(dados)).toBe(esperado);
    expect(criarBancada(dados).omegaLancador).toBe(esperado);
    expect(criarContexto(dados).omegaLancador).toBe(esperado);
    expect(compilarLancador(dados).omegaMax).toBe(esperado);
  });
  it('sem data/fisica.ts a reserva é uma só (500 rad/s)', () => {
    expect(GIRO_LANCADOR_RESERVA).toBe(500);
    expect(giroDoLancador({ ...dados, fisica: undefined })).toBe(500);
  });
});

describe('as duas comandosDeLancamento', () => {
  it('estilo normal, perturbado, forças [1, 1] e PRNG novo da semente: comandos idênticos', () => {
    const banc = criarBancada(dados), specs = [banc.spec('storm-pegasus-105rf'), banc.spec('rock-leone-145wb')] as const;
    for (const semente of [1, 7, 153359]) {
      expect(daTela(specs, banc.omegaLancador, [1, 1], criarPrng(semente))).toEqual(daBancada(banc, specs, semente));
    }
  });
});
