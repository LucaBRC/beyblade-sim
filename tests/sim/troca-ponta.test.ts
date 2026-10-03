// claude---(sistema-4d) troca de ponta pelo giro (F:D; a cadeia do X:D no UB): sem estado, a ponta ativa sai só do |giro|.
import { describe, it, expect } from 'vitest';
import { scale } from '../../src/core/vec3.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { criarCorpo, eixo, giro, inercia } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo, DT } from '../../src/sim/mundo.ts';
import { pontaAtiva } from '../../src/sim/ponta-ativa.ts';
import { materialDaPonta } from '../../src/sim/fatos-contato.ts';
import type { PontaSpec } from '../../src/sim/bey-spec.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

const base = specTeste().ponta;
const SF: PontaSpec = { ...base, forma: 'flat', raio: 0.001, raioGiro: 0.0004, atrito: 0.3 };
const RF: PontaSpec = { ...base, forma: 'borracha', raio: 0.002, raioGiro: 0.0008, atrito: 0.8 };
const S: PontaSpec = { ...base, forma: 'afiada', raio: 0.0005 };
const LIMIAR = 300; // rad/s

/** Corpo em pé girando a w rad/s em torno do eixo. */
function corpoGirando(ponta: PontaSpec, w: number): Corpo {
  const c = criarCorpo(specTeste({ ponta }));
  c.L = inercia(c, scale(eixo(c), w));
  return c;
}

describe('pontaAtiva', () => {
  const comTroca: PontaSpec = { ...SF, troca: { abaixoDe: LIMIAR, ponta: RF } };

  it('sem troca devolve a própria ponta da spec (o mesmo objeto)', () => {
    const c = corpoGirando(SF, 10);
    expect(pontaAtiva(c)).toBe(c.spec.ponta);
  });

  it('troca abaixo do limiar e volta acima, nos dois sentidos de giro (só o |giro| conta)', () => {
    for (const sinal of [1, -1]) {
      const c = corpoGirando(comTroca, sinal * (LIMIAR + 1));
      expect(pontaAtiva(c)).toBe(c.spec.ponta);
      c.L = inercia(c, scale(eixo(c), sinal * (LIMIAR - 1))); // o giro cai: troca
      expect(pontaAtiva(c)).toBe(RF);
      c.L = inercia(c, scale(eixo(c), sinal * (LIMIAR + 1))); // sem estado: o giro volta, a ponta volta
      expect(pontaAtiva(c)).toBe(c.spec.ponta);
    }
  });

  it('fronteira: com |giro| igual ao limiar fica a ponta de cima; um ulp acima do giro, troca', () => {
    const w = Math.abs(giro(corpoGirando(SF, LIMIAR))); // o |giro| que o corpo dá, bit a bit
    const igual: PontaSpec = { ...SF, troca: { abaixoDe: w, ponta: RF } };
    const c = corpoGirando(igual, LIMIAR);
    expect(Math.abs(giro(c))).toBe(w);
    expect(pontaAtiva(c)).toBe(c.spec.ponta);
    const acima: PontaSpec = { ...SF, troca: { abaixoDe: w * (1 + Number.EPSILON), ponta: RF } };
    expect(pontaAtiva(corpoGirando(acima, LIMIAR))).toBe(RF);
  });

  it('cadeia (X:D no UB): XF acima de 400, S²D de 200 a 400, S abaixo de 200', () => {
    const cadeia: PontaSpec = { ...SF, troca: { abaixoDe: 400, ponta: { ...RF, troca: { abaixoDe: 200, ponta: S } } } };
    const c = corpoGirando(cadeia, 500);
    expect(pontaAtiva(c)).toBe(c.spec.ponta);
    expect(pontaAtiva(corpoGirando(cadeia, 300))).toBe(cadeia.troca!.ponta);
    expect(pontaAtiva(corpoGirando(cadeia, 100))).toBe(S);
    expect(pontaAtiva(corpoGirando(cadeia, 0))).toBe(S);
  });

  it('o material da ponta no fato segue a ponta ativa', () => {
    expect(materialDaPonta(corpoGirando(comTroca, LIMIAR + 50))).toBe('plastico');
    expect(materialDaPonta(corpoGirando(comTroca, LIMIAR - 50))).toBe('borracha');
  });
});

describe('troca num bey sozinho', () => {
  it('em pé no plano: o contato usa o raio da 1ª ponta acima do limiar e o da 2ª abaixo', () => {
    const ponta: PontaSpec = { ...SF, troca: { abaixoDe: LIMIAR, ponta: RF } };
    const m = criarMundo({ chao: criarChaoPlano(), beys: [specTeste({ ponta })], semente: 1 });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(315) }); // perde ~8 rad/s por segundo: cruza o limiar em ~2 s
    const vistos = { acima: new Set<number>(), abaixo: new Set<number>() };
    for (let i = 0; i < 4 / DT; i++) {
      const w = Math.abs(giro(m.corpos[0]!)); // o giro do começo do passo é o que escolhe a ponta
      passo(m);
      const k = m.ultimoPasso?.coleta;
      const ip = k?.indicePonta.get(m.corpos[0]!);
      if (!k || ip === undefined || w < 1) continue;
      const raio = k.contatos[ip]!.contensou!.raio;
      if (Math.abs(w - LIMIAR) > 1) (w > LIMIAR ? vistos.acima : vistos.abaixo).add(Number(raio.toFixed(6)));
    }
    expect(vistos.acima.size).toBeGreaterThan(0);
    expect(vistos.abaixo.size).toBeGreaterThan(0);
    for (const r of vistos.acima) expect(r).toBeCloseTo(SF.raio, 4); // em pé, a face cheia: a
    for (const r of vistos.abaixo) expect(r).toBeCloseTo(RF.raio, 4);
  });
});

