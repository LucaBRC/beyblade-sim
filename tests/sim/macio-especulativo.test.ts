// claude---(f2b-ligar)
// Especulativo num par com ponto macio (decisão do coordenador, spec F2b §5.2 estendida): nenhum ponto do par usa o
// atalho de quique especulativo do preparar (quique > 0 && vn0·dt < profundidade); todos seguram em s/h e o quique
// sai depois, no restituir.ts. Sem isso, o metal mais afastado quicava antes de a borracha encostar (medido na cena
// Pegasus × L-Drago: borracha com impulso 0 em 51 ticks; src/tools/diag/f2b/divisao.ts).
import { describe, it, expect } from 'vitest';
import { v, add, UP } from '../../src/core/vec3.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { DT } from '../../src/sim/mundo.ts';
import { resolverContatos } from '../../src/sim/impulsos.ts';
import type { ContatoImpulso } from '../../src/sim/impulsos.ts';
import { preparar } from '../../src/sim/preparar.ts';
import { moduloEfetivo } from '../../src/sim/macio.ts';
import { specTeste } from './apoio.ts';

const macio = { moduloEfetivo: moduloEfetivo({ E: 6.5e6, nu: 0.495 }, { E: 2.95e9, nu: 0.385 }), raio: 0.0065, massa: 0.0125, velocidade: 1.25 };

function descendo(): Corpo {
  const c = criarCorpo(specTeste());
  c.p = v(0, c.spec.l, 0);
  c.v = v(0, -1, 0);
  c.ativo = true;
  return c;
}

/** borracha a 0,1 mm do chão e metal a 0,4 mm, um de cada lado do centro */
function par(c: Corpo, parMacio: boolean): ContatoImpulso[] {
  const k = (dx: number, prof: number, extra: Partial<ContatoImpulso>): ContatoImpulso => ({
    a: c, b: null, ponto: add(c.p, v(dx, -c.spec.l, 0)), normal: UP, profundidade: prof, atrito: 0, restituicao: 0.5,
    raioGiro: 0, correcaoNaPosicao: true, ...(parMacio ? { parMacio } : {}), ...extra,
  });
  return [k(-0.01, -0.0001, { macio, restituicao: 0.25 }), k(0.01, -0.0004, {})];
}

describe('especulativo num par com ponto macio', () => {
  it('o metal segura em s/h, sem o atalho de quique; fora de par macio, o atalho de antes', () => {
    const [, metal] = par(descendo(), true) as [ContatoImpulso, ContatoImpulso];
    expect(preparar(metal, DT).alvo).toBe(-0.0004 / DT);
    const [, antigo] = par(descendo(), false) as [ContatoImpulso, ContatoImpulso];
    expect(preparar(antigo, DT).alvo).toBeCloseTo(0.5, 12); // o quique e·v já no especulativo
  });

  it('o salto não alcança ponto que não encostou: metal a 2 mm (folga > v·dt) fica sem impulso, sem ganho de energia', () => {
    const c = descendo();
    const [borracha, metal] = par(c, true) as [ContatoImpulso, ContatoImpulso];
    const ks = [{ ...borracha, restituicao: 1 }, { ...metal, profundidade: -0.002, restituicao: 1 }];
    const e0 = c.spec.massa * c.v.y * c.v.y;
    const jn = resolverContatos(ks, DT);
    expect(jn[0]).toBeGreaterThan(0);
    expect(jn[1]).toBe(0);
    expect(c.spec.massa * c.v.y * c.v.y).toBeLessThanOrEqual(e0 * (1 + 1e-9));
  });

  it('a borracha, mais perto, leva impulso no tick do choque; com o atalho, o metal quicava', () => {
    const jn = resolverContatos(par(descendo(), true), DT);
    expect(jn[0]).toBeGreaterThan(0);
    const antigo = resolverContatos(par(descendo(), false).map((k) => ({ ...k, macio: undefined }) as ContatoImpulso), DT);
    expect(antigo[1]).toBeGreaterThan(antigo[0]!); // o metal, mais longe, levava mais que a borracha
  });
});
