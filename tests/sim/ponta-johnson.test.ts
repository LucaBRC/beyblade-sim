// claude---(ponta-johnson)
// Ponta plana: a transição face → borda da punção plana inclinada (Johnson, Contact Mechanics, cap. 5). Centro de pressão
// e = min(a, k·s/N), com k = (4/3)·E*·a³ e N = m·g; o ponto vai do centro ao tocado em e/a e o raio do contato vai de a
// (face cheia) ao de borda (raioGiro/(2/3)) em e/a, sem degrau. E o contato da ponta não cria energia.
import { describe, it, expect } from 'vitest';
import { v, sub, scale, len } from '../../src/core/vec3.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { energiaCinetica, eixo } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo, DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import { coletarContatos } from '../../src/sim/contatos-passo.ts';
import { resolverContatos } from '../../src/sim/impulsos.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { MODELOS } from '../../src/sim/tips/index.ts';
import { GRAVIDADE_PESO } from '../../src/sim/tips/disco.ts';
import { GIRO_PURO } from '../../src/sim/contensou.ts';
import { corpoDisco, eixoInclinado } from './disco-chao-apoio.ts';
import { specTeste } from './apoio.ts';

const plano = criarChaoPlano();
// s sai de uma diferença de profundidades: a s ~ 1e-5 a borda (1 µm dentro) e o centro diferem de a·s ~ 3e-8 m, com
// erro de arredondamento ~1e-15 m (1 − cos²θ no plano do disco). Daí a tolerância relativa em t abaixo (não é do sim)
const TOL_T = 1e-6;

/** Disco de corpoDisco (a = 2,775 mm, raioGiro de borda 0,26 mm) inclinado de asin(s), com a borda baixa 1 µm dentro do plano. */
function contatoEm(s: number, k?: number) {
  const incl = Math.asin(s), a = 0.002775;
  const c0 = corpoDisco(eixoInclinado(incl, 0.3), v(0, a * s - 1e-6, 0));
  const c = k === undefined ? c0 : { ...c0, spec: { ...c0.spec, ponta: { ...c0.spec.ponta, rigidezInclinacao: k } } };
  return { c, k: MODELOS.flat.contato(c, plano)! };
}

describe('ponta plana: centro de pressão da punção inclinada', () => {
  it('a gravidade do peso é a do mundo', () => {
    expect(GRAVIDADE_PESO).toBe(GRAVIDADE);
  });

  it('e/a = min(1, k·s/(m·g·a)): o ponto vai do centro ao tocado e o raio do contato acompanha', () => {
    for (const s of [2e-6, 1e-5, 2e-5, 1e-3, 0.17]) {
      const { c, k } = contatoEm(s);
      const { raio: a, raioGiro, rigidezInclinacao } = c.spec.ponta;
      const t = Math.min(1, (rigidezInclinacao * s) / (c.spec.massa * GRAVIDADE * a));
      const e = len(sub(k.ponto, sub(c.p, scale(eixo(c), c.spec.l)))); // ponto e centro no plano do disco
      expect(Math.abs(e / a - t)).toBeLessThan(TOL_T);
      const rc = a * (1 - t) + (raioGiro / GIRO_PURO.uniforme) * t;
      expect(Math.abs(k.raioContato - rc)).toBeLessThan(TOL_T * a);
      expect(k.raioGiro).toBe(GIRO_PURO.uniforme * k.raioContato);
    }
  });

  it('em pé (s = 0) a face inteira apoia: raioGiro = (2/3)·a; no teto, o de borda', () => {
    const c = corpoDisco(v(0, 1, 0), v(0, -1e-6, 0));
    const k = MODELOS.flat.contato(c, plano)!;
    expect(k.raioGiro).toBe(GIRO_PURO.uniforme * c.spec.ponta.raio);
    expect(contatoEm(0.1).k.raioGiro).toBeCloseTo(c.spec.ponta.raioGiro, 15);
  });

  it('a face descola (e = a/3) em θt = N/(4·E*·a²), com k = (4/3)·E*·a³', () => {
    const E = 8e6, a = 0.002775; // borracha macia, para θt cair longe do teto
    const kJ = (4 / 3) * E * a ** 3;
    const { c } = contatoEm(0.01, kJ);
    const sT = (c.spec.massa * GRAVIDADE) / (4 * E * a * a);
    const { k } = contatoEm(sT, kJ);
    expect(k.raioContato).toBeCloseTo(a * (1 - 1 / 3) + (c.spec.ponta.raioGiro / GIRO_PURO.uniforme) / 3, 9);
  });

  // 1% de folga no passo: a s ~ 1e-7 (primeiras amostras) o erro relativo de s chega a ~1e-4. Um degrau seria (a − borda)/passo ~ 270×
  it('sem degrau: o raio do contato muda no máximo o que a lei linear manda entre amostras vizinhas', () => {
    const { c } = contatoEm(1e-3);
    const { raio: a, raioGiro, rigidezInclinacao } = c.spec.ponta;
    const sTeto = (c.spec.massa * GRAVIDADE * a) / rigidezInclinacao, n = 400;
    const inclinacaoMax = (a - raioGiro / GIRO_PURO.uniforme) / sTeto; // d raioContato / ds
    let antes = contatoEm(1e-9).k.raioContato;
    for (let i = 1; i <= n; i++) {
      const s = (1.5 * sTeto * i) / n, rc = contatoEm(s).k.raioContato;
      expect(Math.abs(rc - antes)).toBeLessThanOrEqual(inclinacaoMax * (1.5 * sTeto / n) * 1.01);
      antes = rc;
    }
  });
});

describe('ponta plana: o contato não cria energia', () => {
  /** Laço de impulsos de um tick sobre cópias dos corpos: energia cinética antes (com a gravidade) e depois. */
  function excessoDoTick(m: ReturnType<typeof criarMundo>): { E0: number; dE: number } {
    const corpos = m.corpos.map((x) => ({ ...x }));
    const ativos = corpos.filter((x) => x.ativo);
    for (const x of ativos) x.v = { x: x.v.x, y: x.v.y - GRAVIDADE * DT, z: x.v.z };
    const { contatos } = coletarContatos({ corpos, chao: plano, materiais: m.materiais, arena: m.arena, contato: m.contato }, ativos, DT);
    const energia = (): number => ativos.reduce((s, x: Corpo) => s + energiaCinetica(x), 0);
    const E0 = energia();
    resolverContatos(contatos, DT);
    return { E0, dE: energia() - E0 };
  }

  // claude---(ponta-johnson) com μ 0,8 a 8° a ponta pula (contato em ~1/3 dos ticks; com a lei antiga de 2°, igual: 728):
  // o piso de ticks com contato é por cena
  for (const [nome, atrito, incl, k, minContato] of [
    ['μ 0,275, 3°, plástico', 0.275, 3, undefined, 1500], ['μ 0,8, 8°, plástico', 0.8, 8, undefined, 500],
    ['μ 0,8, 0,2°, borracha', 0.8, 0.2, (4 / 3) * 8e6 * 0.003 ** 3, 1500],
  ] as const) {
    it(`disco inclinado girando no plano, sem penetrar no começo (${nome}): nenhum tick sobe a energia cinética`, () => {
      const base = specTeste({ ponta: { forma: 'flat', raio: 0.003, atrito, raioGiro: 0.0003 } });
      const spec = k === undefined ? base : { ...base, ponta: { ...base.ponta, rigidezInclinacao: k } };
      const m = criarMundo({ chao: plano, beys: [spec], semente: 1, materiais: tabelaUniforme({ atrito: 0, restituicao: 0 }) });
      const th = (incl * Math.PI) / 180;
      enfileirar(
        m,
        { tick: 0, tipo: 'lancar', corpo: 0, params: { x: 0, z: 0, inclinacao: th, direcao: 0, velocidade: 0, omega: 500, alturaQueda: 0.003 * Math.sin(th) } }
      );
      passo(m);
      let violacoes = 0, pior = -Infinity, comContato = 0;
      for (let t = 0; t < 2000; t++) {
        const { E0, dE } = excessoDoTick(m);
        if (dE === 0) { passo(m); continue; } // sem contato no tick: fica fora do pior
        comContato++;
        if (dE > 1e-12 * E0) violacoes++;
        pior = Math.max(pior, dE / E0);
        passo(m);
      }
      process.stdout.write(`[ponta-johnson energia ${nome}] ticks com contato ${comContato}, violações ${violacoes}, pior ΔE ${pior.toExponential(2)}·E\n`);
      expect(comContato).toBeGreaterThan(minContato);
      expect(violacoes).toBe(0);
    });
  }
});
