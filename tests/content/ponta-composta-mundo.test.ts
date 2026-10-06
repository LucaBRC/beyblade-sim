// claude---(ray-striker)
// A ponta composta da CS no mundo inteiro (Ray Unicorno D125CS no BB-10), pelos pedidos A4 e A5 do Crítico:
//  A4: as 2×2 combinações de fisica.contatoBolaExato × fisica.pontaCsComposta: só o hash da CS muda, e só com a composta ligada;
//  A5: a mesma semente, duas vezes, com a composta ligada e a troca ápice ↔ anel acontecendo: hash igual;
//  e o bey exatamente em pé (inclinação 0) por 1000 ticks no mundo: tudo finito.
import { describe, it, expect } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { criarPrng } from '../../src/core/prng.ts';
import type { BeySpec } from '../../src/sim/bey-spec.ts';
import { criarMundo, enfileirar, hashMundo, passo } from '../../src/sim/mundo.ts';
import type { Mundo } from '../../src/sim/mundo.ts';
import { MODELOS } from '../../src/sim/tips/index.ts';
import { criarBancada } from '../../src/tools/bancada/duelo.ts';
import { lancamento, perturbar } from '../../src/tools/bancada/lancamentos.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const dados = await carregarDadosNode();
const banc = criarBancada(dados);
const RAY = 'ray-unicorno-d125cs', S = 'flame-sagittario-c145s';
const grau = Math.PI / 180;

type Toggles = { exato?: number; composta?: number };
const CHAVES = { exato: 'fisica.contatoBolaExato', composta: 'fisica.pontaCsComposta' } as const;

/** compila o bey com os toggles dados (undefined = sem entrada no tuning) e restaura o tuning */
function compilar(id: string, t: Toggles): BeySpec {
  const antes = { ...dados.tuning };
  for (const k of ['exato', 'composta'] as const) { if (t[k] === undefined) delete dados.tuning[CHAVES[k]]; else dados.tuning[CHAVES[k]] = t[k]; }
  try { return compilarBey(id, dados); } finally {
    for (const k of Object.values(CHAVES)) { if (antes[k] === undefined) delete dados.tuning[k]; else dados.tuning[k] = antes[k]; }
  }
}

function lancar(spec: BeySpec, semente: number, inclGraus: number | 'perturbada'): Mundo {
  const m = criarMundo({ chao: banc.chao, beys: [spec], semente, materiais: banc.materiais, arena: banc.arena });
  const base = lancamento(spec, 0, 'normal', banc.omegaLancador);
  const params = inclGraus === 'perturbada' ? perturbar({ ...base, inclinacao: 25 * grau }, criarPrng(semente)) : { ...base, inclinacao: inclGraus * grau };
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params });
  return m;
}

const hashApos = (spec: BeySpec, ticks: number, semente = 1): string => {
  const m = lancar(spec, semente, 'perturbada');
  for (let i = 0; i < ticks; i++) passo(m);
  return hashMundo(m);
};

describe('A4: contatoBolaExato × pontaCsComposta, o hash do mundo (lançada a 25°, 400 ticks)', () => {
  const TICKS = 400;
  for (const exato of [undefined, 1]) {
    it(`com contatoBolaExato ${exato ?? 'sem tuning'}: desligada = sem tuning; ligada muda só a CS`, () => {
      expect(hashApos(compilar(RAY, { exato, composta: 0 }), TICKS)).toBe(hashApos(compilar(RAY, { exato }), TICKS));
      expect(hashApos(compilar(RAY, { exato, composta: 1 }), TICKS)).not.toBe(hashApos(compilar(RAY, { exato, composta: 0 }), TICKS));
      expect(hashApos(compilar(S, { exato, composta: 1 }), TICKS)).toBe(hashApos(compilar(S, { exato, composta: 0 }), TICKS));
    });
  }
});

describe('A5: a mesma semente, duas vezes, passando por θc', () => {
  it('hash igual ao fim e a troca ápice ↔ anel acontece (senão o teste não provaria nada)', () => {
    const spec = compilar(RAY, { composta: 1 });
    const rodar = (): { hash: string; trocas: number } => {
      const m = lancar(spec, 3, 'perturbada');
      const c = m.corpos[0]!;
      let trocas = 0, anterior: boolean | null = null;
      for (let t = 0; t < 4000; t++) {
        passo(m);
        const k = MODELOS[c.spec.ponta.forma].contato(c, m.chao, c.spec.ponta);
        if (!k) continue;
        const anel = k.atrito !== undefined;
        if (anterior !== null && anel !== anterior) trocas++;
        anterior = anel;
      }
      return { hash: hashMundo(m), trocas };
    };
    const a = rodar(), b = rodar();
    expect(a.trocas).toBeGreaterThan(0);
    expect(b).toEqual(a);
  });
});

describe('bey exatamente em pé no mundo, com a composta ligada', () => {
  it('1000 ticks sem NaN (posição, velocidade, orientação e momento angular)', () => {
    const spec = compilar(RAY, { composta: 1 });
    const m = lancar(spec, 1, 0);
    const c = m.corpos[0]!;
    for (let t = 0; t < 1000; t++) {
      passo(m);
      for (const x of [c.p.x, c.p.y, c.p.z, c.v.x, c.v.y, c.v.z, c.q.x, c.q.y, c.q.z, c.q.w, c.L.x, c.L.y, c.L.z]) expect(Number.isFinite(x)).toBe(true);
    }
  });
});
