// claude---(hash-golpes) os 7 campos da janela de golpe que antes ficavam fora do hash (revisão total, D2)
import { describe, expect, it } from 'vitest';
import { iniciarGolpe, novoEstadoGolpes, numerosGolpes } from '../../src/regras/arcade-golpes.ts';
import type { ComandoGolpe } from '../../src/sim/comandos.ts';

const base: ComandoGolpe = {
  tick: 50, tipo: 'golpe', corpo: 0, golpe: 'bloqueio', duracao: 100, ataque: 1, defesa: 1, coice: 1, atrito: 1, giroPonta: 1, devolve: 0, perfeitoTicks: 0,
  perfeitoMult: 1, ateContato: false
};
const numerosDe = (c: Partial<ComandoGolpe>): number[] => {
  const g = novoEstadoGolpes(2);
  iniciarGolpe(g, { ...base, ...c }, 50);
  return numerosGolpes(g);
};
const hashDe = (c: Partial<ComandoGolpe>): string => numerosDe(c).join(',');

describe('hash dos golpes: campos antes esquecidos', () => {
  it('valores iguais dão o mesmo hash', () => {
    expect(hashDe({ coice: 0.4, devolve: 0.3 })).toBe(hashDe({ coice: 0.4, devolve: 0.3 }));
  });
  it.each(
    [['coice', 0.4], ['atrito', 2], ['giroPonta', 0.5], ['devolve', 0.3], ['perfeitoTicks', 10], ['perfeitoMult', 2], ['ateContato', true]] as const
  )('%s diferente do neutro muda o hash',
    (campo, valor) => {
    expect(hashDe({ [campo]: valor })).not.toBe(hashDe({}));
  });
  it('coice ou devolve diferentes entre dois golpes não neutros dão hash diferente', () => {
    expect(hashDe({ coice: 0.4, devolve: 0.3 })).not.toBe(hashDe({ coice: 0.5, devolve: 0.3 }));
    expect(hashDe({ coice: 0.4, devolve: 0.3 })).not.toBe(hashDe({ coice: 0.4, devolve: 0.6 }));
  });
  it('janela com os valores neutros mantém o formato de antes (sem marcador −6)', () => {
    expect(numerosDe({})).toEqual([1, 50, 150, 0, 1, 1, -1]);
  });
});
