// claude---(crista-normal)
// A normal do chão do BB-10 na Tornado Ridge tem de ser a do gradiente da altura que o contato usa. Antes do conserto a
// normal da grade (bilinear dos gradientes centrais) erra 12–20° ali (o topo da crista é mais estreito que a grade de
// 1 mm) e o D4c reprova as sementes 13, 14, 16 e 24.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { criarBancada, comandosDeLancamento } from '../../src/tools/bancada/duelo.ts';
import { criarChaoGrade } from '../../src/sim/chao-grade.ts';
import { criarMundo, enfileirar, passo } from '../../src/sim/mundo.ts';
import type { Fato } from '../../src/sim/comandos.ts';

const dados = await carregarDadosNode();
const g = compilarEstadio('bb10', dados);
const chao = criarChaoGrade(g);
const banc = criarBancada(dados);
const COS_5 = Math.cos((5 * Math.PI) / 180);
const COS_15 = Math.cos((15 * Math.PI) / 180);
const graus = (c: number): string => ((Math.acos(Math.min(1, c)) * 180) / Math.PI).toFixed(2);

/** Normal pela diferença central da altura, com passo pequeno dentro da célula. */
function normalDaAltura(x: number, z: number): { x: number; y: number; z: number } {
  const e = 2e-6;
  const hx = (chao.altura(x + e, z) - chao.altura(x - e, z)) / (2 * e);
  const hz = (chao.altura(x, z + e) - chao.altura(x, z - e)) / (2 * e);
  const l = Math.sqrt(hx * hx + 1 + hz * hz);
  return { x: -hx / l, y: 1 / l, z: -hz / l };
}

/** Pontos no anel da crista (r de 122,6 a 141,9 mm), longe das bordas de célula (a diferença central não atravessa quina). */
function pontosDoAnel(): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < 64; i++) {
    const r = 0.1226 + (0.0193 * i) / 63;
    for (let k = 0; k < 48; k++) {
      const a = (2 * Math.PI * k) / 48 + 0.0137;
      const x = r * Math.cos(a), z = r * Math.sin(a);
      const u = (x - g.origem) / g.passo, w = (z - g.origem) / g.passo;
      const fu = u - Math.floor(u), fw = w - Math.floor(w);
      if (fu < 0.01 || fu > 0.99 || fw < 0.01 || fw > 0.99) continue;
      pts.push([x, z]);
    }
  }
  return pts;
}

describe('chão do BB-10 na crista', () => {
  it('a normal fica a ≤ 5° do gradiente da altura em todo o anel', () => {
    let pior = 1, onde = '';
    for (const [x, z] of pontosDoAnel()) {
      const n = chao.normal(x, z), m = normalDaAltura(x, z);
      const c = n.x * m.x + n.y * m.y + n.z * m.z;
      if (c < pior) { pior = c; onde = `r = ${(Math.sqrt(x * x + z * z) * 1000).toFixed(3)} mm`; }
    }
    expect(pior, `pior ${graus(pior)}° em ${onde}`).toBeGreaterThanOrEqual(COS_5);
  });

  it('alturaENormal dá os mesmos bits de altura + normal no anel', () => {
    const s = { altura: 0, nx: 0, ny: 0, nz: 0 };
    for (const [x, z] of pontosDoAnel()) {
      chao.alturaENormal!(x, z, s);
      const n = chao.normal(x, z);
      expect([s.altura, s.nx, s.ny, s.nz]).toEqual([chao.altura(x, z), n.x, n.y, n.z]);
    }
  });

  // D4c nas sementes que o master reprova (duelo P × L, 6000 ticks, como o fatos-contato.test.ts:67)
  // claude---(crista-normal) medido no ponto TOCADO: o `ponto` da ponta plana é o centro de pressão (centro + raio·t, o braço
  // do impulso); com t < 1 ele cai do outro lado do pé da crista (r ≈ 122,3 contra 122,8 mm, 23°), longe de onde a normal sai
  for (const semente of [11, 13, 14, 16, 24]) {
    it(`D4c, semente ${semente}: normal do fato ponta-chão a ≤ 15° da normal do chão no ponto tocado`, () => {
      const specs = [banc.spec('storm-pegasus-105rf'), banc.spec('meteo-l-drago-lw105lf')] as const;
      const m = criarMundo({ chao: banc.chao, beys: [...specs], semente, materiais: banc.materiais, arena: banc.arena, fatosContato: { cada: 1 } });
      for (const c of comandosDeLancamento(banc, specs, semente)) enfileirar(m, c);
      let pior = 1;
      while (m.tick < 6000) {
        for (const f of passo(m) as Fato[]) {
          if (f.tipo !== 'contato' || f.par !== 'ponta-chao') continue;
          const nc = banc.chao.normal(f.tocado.x, f.tocado.z);
          pior = Math.min(pior, f.normal.x * nc.x + f.normal.y * nc.y + f.normal.z * nc.z);
        }
      }
      expect(pior, `pior ${graus(pior)}°`).toBeGreaterThanOrEqual(COS_15);
    }, 120_000);
  }

  // claude---(crista-normal) o tocado da ponta plana é o fundo do disco; nos pares sem esse conceito, o próprio ponto
  it('fato contato: tocado ≠ ponto na ponta plana inclinada; = ponto no bey × bey e na roda', () => {
    const specs = [banc.spec('storm-pegasus-105rf'), banc.spec('meteo-l-drago-lw105lf')] as const;
    const m = criarMundo({ chao: banc.chao, beys: [...specs], semente: 13, materiais: banc.materiais, arena: banc.arena, fatosContato: { cada: 1 } });
    for (const c of comandosDeLancamento(banc, specs, 13)) enfileirar(m, c);
    let separados = 0, outros = 0;
    while (m.tick < 6000) {
      for (const f of passo(m) as Fato[]) {
        if (f.tipo !== 'contato') continue;
        if (f.par === 'ponta-chao') { if (f.tocado.x !== f.ponto.x || f.tocado.z !== f.ponto.z) separados++; }
        else { outros++; expect(f.tocado).toBe(f.ponto); }
      }
    }
    expect(separados).toBeGreaterThan(0);
    expect(outros).toBeGreaterThan(0);
  }, 120_000);
});
