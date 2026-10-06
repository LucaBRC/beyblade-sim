// claude---(wd-crista)
// Contato exato da ponta bola com o relevo (src/sim/tips/bola-exata.ts, toggle fisica.contatoBolaExato): na crista do BB-10 a penetração
// de uma esfera assentada fica < 0,5 mm (o plano sob o centro dava até 3,3 mm), a WD não ganha velocidade ali, e em chão plano o contato
// é o de sempre. Desligado, o spec nem tem o campo (hash e replays iguais: tests/replays).
import { describe, it, expect } from 'vitest';
import { v } from '../../src/core/vec3.ts';
import { fromAxisAngle } from '../../src/core/quat.ts';
import { criarChaoPlano, criarChaoInclinado } from '../../src/sim/chao.ts';
import { criarChaoGrade } from '../../src/sim/chao-grade.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo } from '../../src/sim/mundo.ts';
import { MODELOS } from '../../src/sim/tips/index.ts';
import { contatoBolaExato } from '../../src/sim/tips/bola-exata.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { criarContexto } from '../../src/tools/visao/batalha.ts';
import { lancamento, perturbar } from '../../src/tools/bancada/lancamentos.ts';
import { criarPrng } from '../../src/core/prng.ts';
import { specTeste } from './apoio.ts';

const grau = Math.PI / 180;
const dados = await carregarDadosNode();
const chao = criarChaoGrade(compilarEstadio('bb10', dados));
const R_WD = 0.008625;

/** altura do centro de uma esfera de raio R assentada (tocando, penetração 0) no perfil radial em z = 0, com o centro em x = r */
function centroAssentado(r: number, R: number): number {
  let yc = -Infinity;
  for (let x = r - R; x <= r + R; x += 0.00002) yc = Math.max(yc, chao.altura(x, 0) + Math.sqrt(Math.max(0, R * R - (x - r) * (x - r))));
  return yc;
}

function corpoBola(raio: number, exato: boolean, inclinacao = 0) {
  const c = criarCorpo(specTeste({ ponta: { forma: 'bola', raio, raioGiro: 0.0002, ...(exato ? { contatoExato: true } : {}) } }));
  c.q = fromAxisAngle(v(0, 0, 1), inclinacao);
  c.p = v(-c.spec.l * Math.sin(inclinacao), -0.0001 + c.spec.l * Math.cos(inclinacao), 0);
  return c;
}

describe('contato exato da bola: crista do BB-10', () => {
  it('esfera da WD assentada (0,3 mm afundada): penetração ≤ 0,3 mm (< 0,5), com o modelo antigo passando de 0,5 em algum raio', () => {
    let pior = 0, piorAntigo = 0;
    for (let rc = 0.118; rc <= 0.132; rc += 0.0005) {
      const c = v(rc, centroAssentado(rc, R_WD) - 0.0003, 0);
      const k = contatoBolaExato(chao, c, R_WD)!;
      expect(k.profundidade).toBeGreaterThan(0.00018);
      pior = Math.max(pior, k.profundidade);
      const n = chao.normal(c.x, c.z); // o modelo de antes: plano sob o centro
      piorAntigo = Math.max(piorAntigo, R_WD - (c.y - chao.altura(c.x, c.z)) * n.y);
    }
    expect(pior).toBeLessThan(0.0005);
    expect(piorAntigo).toBeGreaterThan(0.0005);
  });
  it('assentada e sem afundar: não há penetração (a normal da WD no flanco chega a 49°)', () => {
    for (let rc = 0.118; rc <= 0.126; rc += 0.001) {
      const k = contatoBolaExato(chao, v(rc, centroAssentado(rc, R_WD) + 1e-6, 0), R_WD);
      expect(k === null || k.profundidade < 2e-6).toBe(true);
    }
  });
  it('é determinístico e a normal sai unitária', () => {
    const c = v(0.121, centroAssentado(0.121, R_WD) - 0.0003, 0);
    const a = contatoBolaExato(chao, c, R_WD)!, b = contatoBolaExato(chao, c, R_WD)!;
    expect(b).toEqual(a);
    expect(Math.hypot(a.normal.x, a.normal.y, a.normal.z)).toBeCloseTo(1, 12);
  });
});

describe('contato exato da bola: chão plano e inclinado dão o contato de hoje', () => {
  const casos = [
    ['plano', criarChaoPlano(), 0], ['plano, bey inclinado 20°', criarChaoPlano(), 20 * grau], ['inclinado 10°', criarChaoInclinado(Math.tan(10 * grau), 0), 0]
  ] as const;
  for (const [nome, ch, incl] of casos) {
    for (const R of [0.0004, 0.004]) {
      it(`${nome}, R ${R * 1000} mm`, () => {
        const a = MODELOS.bola.contato(corpoBola(R, false, incl), ch)!, b = MODELOS.bola.contato(corpoBola(R, true, incl), ch)!;
        expect(b.profundidade).toBeCloseTo(a.profundidade, 7);
        expect(b.normal.x).toBeCloseTo(a.normal.x, 3); expect(b.normal.y).toBeCloseTo(a.normal.y, 3);
        expect(b.ponto.x).toBeCloseTo(a.ponto.x, 6); expect(b.ponto.y).toBeCloseTo(a.ponto.y, 6) // normal: 5e-4 (a busca para em R·1e-4);
      });
    }
  }
  it('acima do chão não toca', () => {
    const c = corpoBola(0.004, true); c.p = v(0, 0.01, 0);
    expect(MODELOS.bola.contato(c, criarChaoPlano())).toBeNull();
  });
});

describe('toggle fisica.contatoBolaExato', () => {
  it('padrão ligado (tuning 1, decisão do dono); desligado (0): o PontaSpec não tem o campo; ligado: só a bola o recebe', () => { // claude---(padroes-dono)
    const com = (x: number | undefined) => ({ ...dados, tuning: { ...dados.tuning, ...(x === undefined ? {} : { 'fisica.contatoBolaExato': x }) } });
    expect(compilarBey('beat-lynx-th170wd', dados).ponta.contatoExato).toBe(true);
    expect('contatoExato' in compilarBey('beat-lynx-th170wd', com(0)).ponta).toBe(false);
    expect(compilarBey('beat-lynx-th170wd', com(1)).ponta.contatoExato).toBe(true);
    expect('contatoExato' in compilarBey('big-bang-pegasis-f-d', com(1)).ponta).toBe(compilarBey('big-bang-pegasis-f-d', dados).ponta.forma === 'bola');
  });
});

describe('WD solo na crista (semente do dono): sem salto', () => {
  /** maior ganho de velocidade em 10 ticks e maior penetração do bey solo (sem bey × bey, só o chão) */
  function correr(ligado: boolean) {
    const d = { ...dados, tuning: { ...dados.tuning, 'fisica.contatoBolaExato': ligado ? 1 : 0 } };
    const ctx = criarContexto(d, 'bb10'), spec = compilarBey('beat-lynx-th170wd', d);
    const m = criarMundo({ chao: ctx.chao, beys: [spec], semente: 543457, materiais: ctx.materiais, arena: ctx.arena });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: perturbar(lancamento(spec, 0, 'normal', ctx.omegaLancador), criarPrng(543457)) });
    const c = m.corpos[0]!, vel: number[] = [];
    let ganho = 0;
    for (let t = 0; t < 4000 && (t < 3 || (c.ativo && Math.hypot(c.p.x, c.p.z) < 0.19)); t++) { // o corpo só ativa no passo do lançamento
      passo(m);
      vel.push(Math.hypot(c.v.x, c.v.y, c.v.z));
      if (t >= 100 && vel.length > 10) ganho = Math.max(ganho, vel[t]! - vel[t - 10]!);
    }
    return { ganho, ticks: vel.length };
  }
  it('ligado: ganho em 10 ticks < 0,2 m/s; o modelo antigo passa disso', { timeout: 60000 }, () => {
    const novo = correr(true), antigo = correr(false);
    expect(novo.ticks).toBeGreaterThan(1500);
    expect(novo.ganho).toBeLessThan(0.2);
    expect(antigo.ganho).toBeGreaterThan(0.2);
  });
});
