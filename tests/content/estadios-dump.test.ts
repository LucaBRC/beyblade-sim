// claude---(leva-estadios-dump)
// Estádios do dump do 3DS (bb_2 … bb_6): carregam, saem na escala do bb_1, a arena medida no mapa bate com a tabela da leva e um bey
// lançado parado no centro fica dentro e para por perda de giro (solo curto), como no BB-10 de controle.
import { describe, expect, it } from 'vitest';
import { compilarArena } from '../../src/content/compilar-arena.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { alturaNaGrade, medirParede } from '../../src/content/medir-parede.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada, rodarSolo } from '../../src/tools/bancada/duelo.ts';
import { idsDosEstadios } from '../../src/tools/visao/ciclo-estadio.ts';

const dados = await carregarDadosNode();

// medido no mapa compilado (mm): Ø interno e externo da parede, raio de fora, centro, topo e saídas
// (largura de cada uma, graus). A tigela tem Ø 330 mm em todos; a descrição de cada um está no comentário de data/estadios/dump-*.ts
const TABELA: Record<string, { interno: number; externo: number; fora: number; centro: number; topo: number; saidas: number[] }> = {
  'dump-bb2': { interno: 329.9, externo: 357.1, fora: 185.0, centro: 1.07, topo: 96.4, saidas: [66, 65.5, 65.5] },
  'dump-bb3': { interno: 329.9, externo: 357.1, fora: 185.0, centro: 1.07, topo: 96.4, saidas: [] },
  'dump-bb4': { interno: 391.5, externo: 594.5, fora: 303.6, centro: 16.3, topo: 100.0, saidas: [44.5, 44.5, 44.5, 44.5] },
  'dump-bb4-sem-bolsos': { interno: 313.9, externo: 368.9, fora: 190.8, centro: 16.3, topo: 51.4, saidas: [] },
  'dump-bb5': { interno: 307.8, externo: 391.9, fora: 202.4, centro: 16.3, topo: 88.0, saidas: [] },
  'dump-bb6': { interno: 316.4, externo: 450.8, fora: 231.8, centro: 1.2, topo: 46.5, saidas: [] },
};

describe('estádios do dump do 3DS', () => {
  it('carregam sem erro, entram no ciclo da tecla E e usam o contato do BB-10', () => {
    expect(dados.erros).toEqual([]);
    const ids = idsDosEstadios(dados);
    for (const id of Object.keys(TABELA)) {
      expect(ids).toContain(id);
      expect(dados.estadios.get(id)!.contato).toEqual(dados.estadios.get('bb10')!.contato);
    }
  });

  it('estão na MESMA escala do bb_1 (BB-10): 1 unidade do dump = 1 mm, sem fator', () => {
    const bb10 = dados.estadios.get('bb10')!;
    for (const id of Object.keys(TABELA)) {
      const e = dados.estadios.get(id)!;
      expect(e.escala.si).toBe(bb10.escala.si);
      expect(e.escalaAltura).toBeUndefined();
      expect(dados.alturas.get(id)!.passoMm).toBe(1);
    }
  });

  it('dump-bb2 tem as mesmas 3 saídas do BB-10 (o mesmo hexágono e as mesmas paredes) e dump-bb4 as 4 dos eixos', () => {
    expect(compilarArena('dump-bb2', dados).saidas).toEqual(compilarArena('bb10', dados).saidas);
    expect(compilarArena('dump-bb4', dados).saidas.map((x) => Math.round((x.angulo * 180) / Math.PI))).toEqual([0, 90, 180, 270]);
  });

  for (const [id, t] of Object.entries(TABELA)) {
    it(`${id}: parede, raio de fora, saídas, centro e topo medidos no mapa`, () => {
      const g = compilarEstadio(id, dados), p = medirParede(g), a = compilarArena(id, dados);
      expect(p.interno * 2000).toBeCloseTo(t.interno, 0);
      expect(p.externo * 2000).toBeCloseTo(t.externo, 0);
      expect(a.raioFora * 1000).toBeCloseTo(t.fora, 0);
      expect(alturaNaGrade(g, 0, 0) * 1000).toBeCloseTo(t.centro, 1);
      expect(g.alturas.reduce((m, h) => Math.max(m, h), 0) * 1000).toBeCloseTo(t.topo, 0);
      expect(a.saidas).toHaveLength(t.saidas.length);
      a.saidas.forEach((x, i) => expect((x.largura * 180) / Math.PI).toBeCloseTo(t.saidas[i]!, 1));
      // o raio de fora é a face de fora da parede mais a margem do BB-10 (2,8 a 10 mm)
      expect(a.raioFora - p.externo).toBeGreaterThan(0.0028 - 1e-9);
      expect(a.raioFora - p.externo).toBeLessThan(0.01 + 1e-9);
    });
  }

  it('a rampa da tigela sobe do centro para a borda (r 100 → 150 → 163 mm) em todos', () => {
    for (const id of Object.keys(TABELA)) {
      const g = compilarEstadio(id, dados);
      const h = (r: number): number => alturaNaGrade(g, r / 1000, 0.0001);
      expect(h(150)).toBeGreaterThan(h(100));
      expect(h(163)).toBeGreaterThan(h(150));
    }
  });
});

describe('solo curto no centro dos estádios do dump', () => {
  // ω = 25 rad/s (≈ 240 rpm), parado no centro; o controle é o BB-10 com o mesmo lançamento
  const params = { x: 0, z: 0, inclinacao: 0, direcao: 0, velocidade: 0, omega: 25, alturaQueda: 0.01 };
  for (const id of ['bb10', ...Object.keys(TABELA)]) {
    it(`${id}: fica dentro e para por perda de giro em poucos segundos`, () => {
      const banc = criarBancada(dados, id);
      let rMax = 0;
      const s = rodarSolo(
        banc, 'storm-pegasus-105rf', 1,
        { tetoSegundos: 20, perturbar: false, params, aoPasso: (m) => { rMax = Math.max(rMax, Math.hypot(m.corpos[0]!.p.x, m.corpos[0]!.p.z)); } }
      );
      expect(s.fatos.some((f) => f.tipo === 'saiu')).toBe(false);
      expect(s.fim).toMatchObject({ tipo: 'parou', corpo: 0, motivo: 'sem-giro' });
      expect(s.ticks * s.mundo.dt).toBeLessThan(10);
      expect(rMax).toBeLessThan(id === 'bb10' ? 0.165 : medirParede(compilarEstadio(id, dados)).interno);
    }, 60_000);
  }
});

// A grade do bb10 cobre o raio de fora com 40 mm de folga; a do dump-bb4 só com 3,6 mm nos eixos (grade de ±300 mm, raio de fora 303,6 mm).
// Um bey lançado para fora a 5 m/s (a partir de r = 120 mm) sai com o fato `saiu`, sem NaN, mesmo onde o chão acaba (FORA_DA_GRADE).
describe('saída pelo vão ou por cima da parede nos estádios do dump', () => {
  const CASOS: [string, number, number | null][] = [
    ['dump-bb2', 34, null], ['dump-bb3', 34, null], ['dump-bb4', 0, 0], ['dump-bb4', 45, null], ['dump-bb4-sem-bolsos', 0, null], ['dump-bb5', 30, null],
    ['dump-bb6', 0, null]
  ];
  for (const [id, graus, saida] of CASOS) {
    it(`${id} a ${graus}°: sai (${saida === null ? 'por cima da parede ou do lábio' : `pela saída ${saida}`}) em menos de 1 s, com tudo finito`, () => {
      const a = (graus * Math.PI) / 180, banc = criarBancada(dados, id);
      let finito = true;
      const s = rodarSolo(banc, 'storm-pegasus-105rf', 1, { tetoSegundos: 8, perturbar: false,
        params: { x: 0.12 * Math.cos(a), z: 0.12 * Math.sin(a), inclinacao: 0, direcao: a, velocidade: 5, omega: 400, alturaQueda: 0.01 },
        aoPasso: (m) => { const p = m.corpos[0]!.p; if (![p.x, p.y, p.z].every(Number.isFinite)) finito = false; } });
      expect(finito).toBe(true);
      expect(s.fim).toMatchObject({ tipo: 'saiu', corpo: 0, saida });
      expect(s.ticks * s.mundo.dt).toBeLessThan(1);
    }, 60_000);
  }
});
