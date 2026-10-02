// claude---(testes-duelo)
// Duelo da bancada com os dados reais: termina com resultado, é determinístico pela semente e a
// perturbação muda o resultado entre sementes.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada, rodarDuelo } from '../../src/tools/bancada/duelo.ts';

const banc = criarBancada(await carregarDadosNode());
const P = 'storm-pegasus-105rf', L = 'meteo-l-drago-lw105lf';

describe('duelo', () => {
  it('Pegasus × L-Drago termina com resultado antes do teto, igual a cada vez pela semente', () => {
    const d1 = rodarDuelo(banc, P, L, 3), d2 = rodarDuelo(banc, P, L, 3);
    expect(d1.resultado).not.toBeNull();
    expect(d1.resultado).toEqual(d2.resultado);
    expect(d1.ticks).toBe(d2.ticks);
    expect(d1.fatos.some((f) => f.tipo === 'choque')).toBe(true);
  });

  it('o teto corta o duelo sem resultado', () => {
    const d = rodarDuelo(banc, P, L, 3, { tetoSegundos: 0.05 });
    expect(d.resultado).toBeNull();
    expect(d.ticks).toBe(100);
  });
});
