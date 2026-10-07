// claude---(modos-motor) Nos dados reais, o modo 0 (o padrão de cada bey com modos) compila igual ao mesmo bey sem modos: escolher modos não muda
// o jogo padrão. Invariante lida dos dados (sem lista de ids): bey novo com modo entra sozinho. O hash dos replays do jogo padrão trava o resto.
import { describe, expect, it } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import type { Bey } from '../../src/content/tipos.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const dados = await carregarDadosNode();
const comModos = [...dados.beys.values()].filter((b) => (b.modos?.length ?? 0) > 0).map((b) => b.id);

describe('modo 0 = o bey sem modos (dados reais)', () => {
  it('há beys com modos (o teste não passa vazio)', () => {
    expect(dados.erros).toEqual([]);
    expect(comModos.length).toBeGreaterThanOrEqual(12);
  });
  it.each(comModos)('%s: o modo 0 compila igual ao bey sem modos', (id) => {
    const { modos: _modos, ...resto } = dados.beys.get(id)!;
    const sem = { ...dados, beys: new Map(dados.beys).set(id, resto as Bey) };
    const m0 = dados.beys.get(id)!.modos![0]!.id;
    expect(compilarBey(id, dados, m0)).toEqual(compilarBey(id, sem));
    expect(compilarBey(id, dados)).toEqual(compilarBey(id, sem));
  });
});
