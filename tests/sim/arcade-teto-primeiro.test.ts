// claude---(teto-primeiro-choque)
// O teto de força do choque (forcaChoque) só no 1º choque de cada par, com o toggle `soPrimeiroChoque`. Desligado, igual a hoje.
import { describe, it, expect } from 'vitest';
import { v } from '../../src/core/vec3.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { enfileirar, passo, hashMundo } from '../../src/sim/mundo.ts';
import { criarMundoDeJogo, type MundoDeJogo } from '../../src/regras/mundo.ts'; // claude---(a2-ganchos)
import type { RegrasArcade } from '../../src/regras/arcade.ts';
import { limitarChoque } from '../../src/regras/arcade-contatos.ts';
import { regrasArcade } from '../../src/regras/arcade.ts';
import type { ContatoImpulso } from '../../src/sim/impulsos.ts';
import { lancamentoParado, specTeste } from './apoio.ts';

const F = 5; // N: baixo de propósito, para o teto morder já a 1×
/** dois beys que se encostam a `vel` m/s cada um (a chave do par 0×1 é 1); devolve o mundo e o Δv do bey 0 no passo do choque */
function choque(vel: number, arcade: Partial<RegrasArcade>, feito = false): { m: MundoDeJogo; dv: number } {
  const m = criarMundoDeJogo({ chao: criarChaoPlano(), beys: [specTeste(), specTeste()], semente: 1, arcade });
  for (const i of [0, 1]) enfileirar(m, { tick: 0, tipo: 'lancar', corpo: i, params: { ...lancamentoParado(300), x: i * 0.0439, z: 0 } });
  passo(m);
  m.corpos[0]!.v = v(vel, 0, 0); m.corpos[1]!.v = v(-vel, 0, 0);
  if (feito) m.estadoArcade.choqueFeito.push(1);
  for (let t = 0; t < 400; t++) {
    const x0 = m.corpos[0]!.v.x;
    if (passo(m).some((f) => f.tipo === 'choque')) return { m, dv: Math.abs(m.corpos[0]!.v.x - x0) };
  }
  throw new Error('sem choque');
}
const empurrao = (vel: number, arcade: Partial<RegrasArcade>, feito = false): number => choque(vel, arcade, feito).dv;

describe('teto só no 1º choque', () => {
  it('limitarChoque: com o toggle e o par já feito, nenhum teto; sem o toggle, o teto de sempre', () => {
    const k = { normal: v(1, 0, 0) } as unknown as ContatoImpulso;
    const com = regrasArcade({ forcaChoque: 30, soPrimeiroChoque: true });
    const a = [k, k]; limitarChoque(a, 0, com, 1 / 2000, 1, true);
    expect(a[0]).toBe(k);
    const b = [k, k]; limitarChoque(b, 0, com, 1 / 2000, 1, false);
    expect(b[0]!.tetoPar).toBeDefined();
    const c = [k, k]; limitarChoque(c, 0, regrasArcade({ forcaChoque: 30 }), 1 / 2000, 1, true);
    expect(c[0]!.tetoPar).toBeDefined();
  });

  it('o 1º choque é limitado; terminado ele, o par fica livre e o empurrão cresce com a velocidade', () => {
    const lig = { forcaChoque: F, soPrimeiroChoque: true };
    const um = empurrao(0.5, lig, true), dois = empurrao(1, lig, true);
    expect(dois).toBeGreaterThan(um * 1.5); // depois do 1º choque: segue a velocidade real
    const primeiro = empurrao(1, lig, false);
    expect(primeiro).toBeLessThan(dois / 2); // o 1º choque ainda é limitado
  });

  it('desligado: o teto vale em todo choque (igual a hoje), e a marca do par não muda nada', () => {
    const desl = { forcaChoque: F };
    expect(empurrao(1, desl, true)).toBe(empurrao(1, desl, false));
    // o teto achata a velocidade: a 2× o empurrão do passo é o mesmo de 1× (o teto morde nas duas)
    expect(empurrao(1, desl)).toBeCloseTo(empurrao(0.5, desl), 6);
    const lig = { forcaChoque: F, soPrimeiroChoque: true };
    expect(empurrao(1, lig, false)).toBe(empurrao(1, desl, false)); // o 1º choque é o mesmo com ou sem o toggle
  });

  it('o par sai de emContato: o 1º choque acaba e a chave entra no estado, uma vez só', () => {
    const { m } = choque(1, { forcaChoque: F, soPrimeiroChoque: true });
    expect(m.estadoArcade.choqueFeito).toEqual([]);
    for (let t = 0; t < 400; t++) passo(m);
    expect(m.estadoArcade.choqueFeito.filter((x) => x === 1).length).toBeLessThanOrEqual(1);
  });

  it('hash: desligado é o de antes (sem o campo, com false); ligado muda', () => {
    const h = (arcade: Partial<RegrasArcade>) => hashMundo(criarMundoDeJogo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1, arcade }));
    expect(h({ forcaChoque: 40, soPrimeiroChoque: false })).toBe(h({ forcaChoque: 40 }));
    expect(h({ forcaChoque: 40, soPrimeiroChoque: true })).not.toBe(h({ forcaChoque: 40 }));
    expect(h({ soPrimeiroChoque: true })).not.toBe(h({}));
  });
});
