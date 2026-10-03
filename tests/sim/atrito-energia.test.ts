// claude---(f2b-ligar)
// Atrito em bloco (atrito-bloco.ts, Moreau 1988) em cenas reais: o passo de atrito da passada nunca sobe a
// energia cinética além do que o disco encolhido obriga. A garantia do §3 do spec vale com o j anterior no
// disco; se o jn caiu entre passadas, r encolhe e devolver atrito sobe a energia com qualquer método. O
// invariante que vale sempre: E depois do atrito ≤ E com o j anterior só puxado (radial) para o disco novo
// (o novo j minimiza a energia no disco, e esse ponto puxado está no disco). Com o j anterior no disco,
// isso é ΔE ≤ 0. Roda o código de produção (preparar, passadaNormal, passadaAtrito, passadaGiro) sobre
// cópias dos corpos, tick a tick, sem os ganchos do manifold (o bloco só mexe na normal).
import { describe, it, expect } from 'vitest';
import { dot } from '../../src/core/vec3.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada, comandosDeLancamento } from '../../src/tools/bancada/duelo.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import type { Chao } from '../../src/sim/chao.ts';
import { energiaCinetica } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo, DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import type { Mundo } from '../../src/sim/mundo.ts';
import type { Comando } from '../../src/sim/comandos.ts';
import { coletarContatos } from '../../src/sim/contatos-passo.ts';
import { preparar, velocidadeRelativa } from '../../src/sim/preparar.ts';
import { passadaNormal, passadaAtrito, passadaGiro } from '../../src/sim/impulsos.ts';
import { acoplamentoTangente } from '../../src/sim/atrito-bloco.ts';

const banc = criarBancada(await carregarDadosNode());
const P = banc.spec('storm-pegasus-105rf'), L = banc.spec('meteo-l-drago-lw105lf');

interface Conta { passos: number; beyBey: number; encolhido: number; violacoes: number; radialCriaria: number; piorExcesso: number }

/** ΔE de um impulso tangente Δ (vtᵀΔ + ½ΔᵀKΔ) */
const dE = (K: { k11: number; k12: number; k22: number }, vt1: number, vt2: number, d1: number, d2: number) =>
  vt1 * d1 + vt2 * d2 + 0.5 * (K.k11 * d1 * d1 + 2 * K.k12 * d1 * d2 + K.k22 * d2 * d2);

/** O laço de um tick sobre cópias dos corpos, conferindo cada passo de atrito. */
function conferirTick(m: Mundo, chao: Chao, c: Conta): void {
  const corpos = m.corpos.map((x) => ({ ...x }));
  const ativos = corpos.filter((x) => x.ativo);
  for (const x of ativos) x.v = { x: x.v.x, y: x.v.y - GRAVIDADE * DT, z: x.v.z };
  const { contatos } = coletarContatos({ corpos, chao, materiais: m.materiais, arena: m.arena, contato: m.contato }, ativos, DT);
  const ps = contatos.map((k) => preparar(k, DT));
  const energia = (): number => ativos.reduce((s, x: Corpo) => s + energiaCinetica(x), 0);
  for (let it = 0; it < 4; it++) {
    for (const p of ps) {
      passadaNormal(p);
      const r = p.k.atrito * p.jn * p.fator;
      if (r > 0) {
        const vc = velocidadeRelativa(p), vt1 = dot(vc, p.t1), vt2 = dot(vc, p.t2);
        const K = acoplamentoTangente(p.k.a, p.k.b, p.rA, p.rB, p.t1, p.t2);
        const nj = Math.hypot(p.j1, p.j2), f = nj > r ? r / nj : 1;
        const puxado = dE(K, vt1, vt2, p.j1 * f - p.j1, p.j2 * f - p.j2);
        // a radial de antes, no mesmo estado
        let a1 = p.j1 - p.m1 * vt1, a2 = p.j2 - p.m2 * vt2;
        const mod = Math.hypot(a1, a2);
        if (mod > r) { a1 *= r / mod; a2 *= r / mod; }
        const radial = dE(K, vt1, vt2, a1 - p.j1, a2 - p.j2);
        const E0 = energia();
        passadaAtrito(p);
        const excesso = energia() - E0 - puxado;
        const tol = 1e-12 * E0 + 1e-9 * Math.abs(puxado);
        c.passos++;
        if (p.k.b) c.beyBey++;
        if (f < 1) c.encolhido++;
        if (excesso > tol) c.violacoes++;
        if (radial - puxado > tol) c.radialCriaria++;
        c.piorExcesso = Math.max(c.piorExcesso, excesso / E0);
      } else passadaAtrito(p);
      passadaGiro(p);
    }
  }
}

function rodar(m: Mundo, chao: Chao, comandos: readonly Comando[], ticks: number, c: Conta): void {
  for (const cmd of comandos) enfileirar(m, cmd);
  for (let t = 0; t < ticks; t++) {
    if (!comandos.some((cmd) => cmd.tick === m.tick)) conferirTick(m, chao, c); // tick com fonte (lançamento) fica de fora
    passo(m);
  }
}

describe('atrito em bloco em cenas reais', () => {
  it('o passo de atrito não sobe a energia além do disco encolhido (duelo P × L no BB-10 e choques em pé)', () => {
    const c: Conta = { passos: 0, beyBey: 0, encolhido: 0, violacoes: 0, radialCriaria: 0, piorExcesso: -Infinity };
    // duelo curto de verdade: pontas inclinadas na tigela, contorno no chão
    const m = criarMundo({ chao: banc.chao, beys: [P, L], semente: 1, materiais: banc.materiais, arena: banc.arena });
    rodar(m, banc.chao, comandosDeLancamento(banc, [P, L], 1), 3000, c);
    // choques bey × bey em pé, um contra o outro (a cena do manifold-borracha), 6 × 6 fases
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      const chao = criarChaoPlano(-1);
      const w = criarMundo({ chao, beys: [P, L], semente: 1, materiais: banc.materiais });
      const base = { z: 0, inclinacao: 0.05, velocidade: 0.5, omega: 500, alturaQueda: 1 };
      rodar(w, chao, [
        { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.026, direcao: 0, fase: 1.05 * i } },
        { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.026, direcao: Math.PI, fase: 1.05 * j } },
      ], 60, c);
    }
    process.stdout.write(`[atrito-energia] passos de atrito ${c.passos} (bey × bey ${c.beyBey}), disco encolhido ${c.encolhido}, ` +
      `violações ${c.violacoes}, a radial criaria energia em ${c.radialCriaria}, pior excesso ${c.piorExcesso.toExponential(2)}·E\n`);
    expect(c.passos).toBeGreaterThan(5000);
    expect(c.beyBey).toBeGreaterThan(100);
    expect(c.violacoes).toBe(0);
  });
});
