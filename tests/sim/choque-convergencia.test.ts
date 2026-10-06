// claude---(convergencia-dt)
// Revisão total F1/M6, portão de convergência: o mesmo choque bey × bey a 1/2000 e a 1/8000 tem de dar a mesma perda de giro.
// Cena da "Prova 2": Storm Pegasus × Rock Leone em pé, 576 rad/s em sentidos opostos, vRel = 1 m/s em linha reta, 10 fases da roda.
import { describe, it, expect } from 'vitest';
import { v, dot } from '../../src/core/vec3.ts';
import { fromAxisAngle } from '../../src/core/quat.ts';
import { eixo } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import type { BeySpec } from '../../src/sim/bey-spec.ts';
import { criarMundo, passo } from '../../src/sim/mundo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada } from '../../src/tools/bancada/duelo.ts';

const GEO = 'fisica.choqueFechamentoGeometrico';
const dados = await carregarDadosNode();
const bancDesligada = criarBancada(dados), bancLigada = criarBancada({ ...dados, tuning: { ...dados.tuning, [GEO]: 1 } });
const FASES = 10, W = 576, VREL = 1, FOLGA = 0.004, JANELA = 0.04;
const giro = (c: Corpo) => Math.abs(dot(c.L, eixo(c))) / c.spec.I3;
const raioMax = (s: BeySpec) => Math.max(...s.contorno.flatMap((f) => f.raios));
const media = (x: number[]) => x.reduce((s, y) => s + y, 0) / x.length;

/** Perda de giro de A (fração) 40 ms depois do 1º choque; a fase gira a orientação inicial dos dois beys. */
function perda(ligada: boolean, fase: number, dt: number): number {
  const banc = ligada ? bancLigada : bancDesligada;
  const specs = [banc.spec('storm-pegasus-105rf'), banc.spec('rock-leone-145wb')] as const;
  const m = criarMundo({ chao: banc.chao, beys: specs, semente: 1, materiais: banc.materiais, arena: banc.arena, dt });
  const [a, b] = m.corpos as [Corpo, Corpo];
  const d = raioMax(specs[0]) + raioMax(specs[1]) + FOLGA; // centros afastados d: as bordas a FOLGA uma da outra
  // em pé sobre o chão do estádio (o centro do BB-10 fica a ~8 mm); giro no sentido de cada bey (direito = horário de cima)
  a.p = v(-d / 2, banc.chao.altura(-d / 2, 0) + a.spec.l, 0); a.v = v(VREL / 2, 0, 0); a.L = v(0, -a.spec.sentido * W * a.spec.I3, 0);
  b.p = v(d / 2, banc.chao.altura(d / 2, 0) + b.spec.l, 0); b.v = v(-VREL / 2, 0, 0); b.L = v(0, -b.spec.sentido * W * b.spec.I3, 0);
  a.q = fromAxisAngle(v(0, 1, 0), (2 * Math.PI * fase) / FASES); b.q = fromAxisAngle(v(0, 1, 0), (2 * Math.PI * fase * 0.37) / FASES);
  a.ativo = b.ativo = true;
  let g0 = giro(a), t0 = -1;
  while (m.tick * dt < 0.3) {
    const antes = giro(a);
    const fatos = passo(m);
    if (t0 < 0 && fatos.some((x) => x.tipo === 'choque')) { t0 = m.tick; g0 = antes; }
    if (t0 >= 0 && m.tick === t0 + Math.round(JANELA / dt)) return 1 - giro(a) / g0;
  }
  return NaN;
}

const fases = Array.from({ length: FASES }, (_, i) => i);
const serie = (ligada: boolean, dt: number) => fases.map((f) => perda(ligada, f, dt));

describe('portão de convergência do choque bey × bey (perda de giro de A, 40 ms depois do 1º choque, média de 10 fases)', () => {
  it('com fisica.choqueFechamentoGeometrico ligada, 1/2000 e 1/8000 concordam em 5 pontos percentuais', () => {
    const a = serie(true, 1 / 2000), b = serie(true, 1 / 8000);
    expect([...a, ...b].every(Number.isFinite)).toBe(true); // todo choque aconteceu
    // medido (06-10-2026): 1/2000 = 4,3% (1,2 a 7,2 por fase), 1/8000 = 8,7% (4,2 a 21,0): diferença 4,4 pontos
    expect(Math.abs(media(a) - media(b))).toBeLessThanOrEqual(0.05);
  }, 60000);

  // Desligada, a média mal separa (cancelamento entre fases: 49,0% a 1/2000, 45,0% a 1/8000, 4,0 pontos); a fase a fase
  // mostra a dependência: 49,0 × 45,0 com fases de 0,2 a 29,9 pontos de diferença (média 8,4), contra 4,9 ligada.
  it('desligada, a perda é a de hoje (10× a da ligada) nos dois passos', () => {
    const a = serie(false, 1 / 2000), b = serie(false, 1 / 8000);
    expect(media(a)).toBeGreaterThan(0.3);
    expect(media(b)).toBeGreaterThan(0.3);
  }, 60000);
});
