// claude---(soleira-ajuste)
// Replay no arena com a soleira fora do padrão: o campo `soleira` (mm) do replay monta o chão, roda igual duas vezes, e
// sem o campo vale a assada (5 mm) mesmo com outro valor no tuning salvo.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { montarMundoDoReplay, rodarReplay, soleiraDoReplay, type Replay } from '../../src/tools/replay.ts';
import { criarBancada, comandosDeLancamento } from '../../src/tools/bancada/duelo.ts';

const dados = await carregarDadosNode();
const banc = criarBancada(dados, 'arena');
const base: Omit<Replay, 'hashes'> = {
  beys: ['storm-pegasus-105rf', 'meteo-l-drago-lw105lf'], estadio: 'arena', semente: 1, ticks: 2000,
  comandos: comandosDeLancamento(banc, [banc.spec('storm-pegasus-105rf'), banc.spec('meteo-l-drago-lw105lf')], 1),
};
const BOCA = 0.217 * Math.SQRT1_2; // r 217 mm a 45°, a boca do primeiro bolso
const naBoca = (r: Omit<Replay, 'hashes'>, d = dados): number => montarMundoDoReplay(r, d).chao.altura(BOCA, BOCA);

describe('replay com a soleira do arena', () => {
  it('soleira 2 roda igual duas vezes, e o campo chega ao chão (boca do bolso mais baixa que com 5)', () => {
    const r = { ...base, soleira: 2 };
    expect(rodarReplay(r, dados)).toEqual(rodarReplay(r, dados));
    expect(naBoca(r)).toBeLessThan(naBoca(base) - 0.001);
  });

  it('sem o campo vale a assada, mesmo com 3 mm no tuning; só se grava a soleira ≠ 5', () => {
    const salvo3 = { ...dados, tuning: { ...dados.tuning, 'estadios.arena.soleira': 0.003 } };
    expect(naBoca(base, salvo3)).toBe(naBoca(base));
    expect(soleiraDoReplay('arena', dados)).toEqual({});
    expect(soleiraDoReplay('arena', salvo3)).toEqual({ soleira: 3 });
    expect(soleiraDoReplay('bb10', salvo3)).toEqual({});
  });
});
