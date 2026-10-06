// claude---(leva-estadios-outros)
// Estádios do DS, do Thingiverse e do Tinkercad do dono: carregam, ficam na MESMA escala do bb_1 (o fator de unidade mora no pipeline), a arena medida no
// mapa bate com a tabela da leva, um bey parado no centro fica dentro e para por perda de giro (solo curto), e um lançado a 5 m/s sai sem NaN.
import { describe, expect, it } from 'vitest';
import { compilarArena } from '../../src/content/compilar-arena.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { alturaNaGrade, medirParede } from '../../src/content/medir-parede.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada, rodarSolo } from '../../src/tools/bancada/duelo.ts';
import { RAIO_LANCAMENTO } from '../../src/tools/bancada/lancamentos.ts';
import { idsDosEstadios } from '../../src/tools/visao/ciclo-estadio.ts';
import { PALETAS_ESTADIO, coresDoEstadio } from '../../src/tools/visao/cores-estadio.ts';
import { malhaEstadio } from '../../src/tools/visao/cena.ts';
import * as THREE from 'three';

const dados = await carregarDadosNode();

// medido no mapa compilado (mm): Ø interno e externo da parede, raio de fora, centro, lábio (menor altura nos ângulos a r = interno + 3 mm; no bb10 dá 46,3, o
// lábio
// da tabela do dump), topo e a largura (graus) de cada saída por ordem de ângulo.
// Os DS dão 0 saídas: a plataforma de fora fica a 48% a 70% do topo da parede (o anel de medição só conta abaixo de 50%), como no bb_5 do dump
const TABELA: Record<string, { interno: number; externo: number; fora: number; centro: number; labio: number; topo: number; saidas: number[] }> = {
  'ds-normal': { interno: 327.7, externo: 357.3, fora: 185.0, centro: 24.19, labio: 52.7, topo: 80.4, saidas: [] },
  'ds-gravel': { interno: 327.8, externo: 357.0, fora: 184.9, centro: 24.84, labio: 49.5, topo: 81.0, saidas: [] },
  'ds-ice': { interno: 328.9, externo: 378.2, fora: 195.5, centro: 26.55, labio: 57.6, topo: 100.6, saidas: [] },
  'ds-tournament': { interno: 328.0, externo: 400.3, fora: 206.6, centro: 18.63, labio: 54.3, topo: 74.9, saidas: [] },
  'ds-dead-or-alive': { interno: 315.1, externo: 435.1, fora: 224.0, centro: 23.48, labio: 81.4, topo: 100.6, saidas: [] },
  // hexágonos e octógono: as "saídas" são, em quase todas, o anel de medição passando além dos lados do polígono (altura 0): ver o teste do anel mais abaixo
  'hexagono-fixed': { interno: 329.1, externo: 400.4, fora: 206.6, centro: 13.51, labio: 50.7, topo: 86.2, saidas: [35, 33.5, 35, 38.5, 29.5, 38.5] },
  'hexagono-flatbottom': { interno: 330.3, externo: 400.2, fora: 206.5, centro: 4.67, labio: 33.3, topo: 69.0, saidas: [35, 46.5, 35, 49, 29.5, 49] },
  'pigworthy-centro': { interno: 170.0, externo: 326.5, fora: 169.6, centro: 11.51, labio: 12.9, topo: 17.0, saidas: [] },
  'caneruyank-octogono': { interno: 322.4, externo: 402.8, fora: 207.8, centro: 19.71, labio: 42.1, topo: 67.4, saidas: [24, 31.5, 22, 31.5, 8.5] },
  'burst-custom': { interno: 276.6, externo: 334.2, fora: 173.5, centro: 2.46, labio: 15.9, topo: 33.5, saidas: [] },
};
const IDS = Object.keys(TABELA);
const GRAU = Math.PI / 180;

describe('estádios do DS, do Thingiverse e do Tinkercad', () => {
  it('carregam sem erro, entram no ciclo da tecla E e usam o contato do BB-10', () => {
    expect(dados.erros).toEqual([]);
    const ids = idsDosEstadios(dados);
    for (const id of IDS) {
      expect(ids).toContain(id);
      expect(dados.estadios.get(id)!.contato).toEqual(dados.estadios.get('bb10')!.contato);
    }
  });

  it('estão na MESMA escala do bb_1 (BB-10): o mapa já sai em mm reais, sem fator no dado', () => {
    const bb10 = dados.estadios.get('bb10')!;
    for (const id of IDS) {
      const e = dados.estadios.get(id)!;
      expect(e.escala.si).toBe(bb10.escala.si);
      expect(e.escalaAltura).toBeUndefined();
      expect(dados.alturas.get(id)!.passoMm).toBe(1);
    }
  });

  it('a tigela de jogo dos DS, dos hexágonos e do octógono fica em Ø 315 a 331 mm (a do BB-10 é 330); o lançamento do duelo (120 mm) cabe dentro da parede em todos, menos no fragmento do Pigworthy', () => {
    for (const id of IDS.filter((x) => x.startsWith('ds-') || x.startsWith('hexagono-') || x === 'caneruyank-octogono')) {
      expect(TABELA[id]!.interno, id).toBeGreaterThan(315);
      expect(TABELA[id]!.interno, id).toBeLessThan(331);
    }
    for (const id of IDS) {
      expect(compilarArena(id, dados).raioFora, id).toBeGreaterThan(RAIO_LANCAMENTO);
      if (id !== 'pigworthy-centro') expect(medirParede(compilarEstadio(id, dados)).interno, id).toBeGreaterThan(RAIO_LANCAMENTO);
    }
  });

  for (const [id, t] of Object.entries(TABELA)) {
    it(`${id}: parede, raio de fora, saídas, centro e topo medidos no mapa`, () => {
      const g = compilarEstadio(id, dados), p = medirParede(g), a = compilarArena(id, dados);
      expect(p.interno * 2000).toBeCloseTo(t.interno, 0);
      expect(p.externo * 2000).toBeCloseTo(t.externo, 0);
      expect(a.raioFora * 1000).toBeCloseTo(t.fora, 0);
      expect(alturaNaGrade(g, 0, 0) * 1000).toBeCloseTo(t.centro, 1);
      const r = p.interno + 0.003;
      const labio = Math.min(...Array.from({ length: 180 }, (_, k) => alturaNaGrade(g, r * Math.cos(k * 2 * GRAU), r * Math.sin(k * 2 * GRAU)) * 1000));
      expect(labio).toBeCloseTo(t.labio, 0);
      expect(g.alturas.reduce((m, h) => Math.max(m, h), 0) * 1000).toBeCloseTo(t.topo, 0);
      expect(a.saidas).toHaveLength(t.saidas.length);
      a.saidas.forEach((x, i) => expect((x.largura * 180) / Math.PI).toBeCloseTo(t.saidas[i]!, 1));
      // o raio de fora é a face de fora da parede mais a margem do BB-10 (2,8 a 10 mm)
      expect(a.raioFora - p.externo).toBeGreaterThan(0.0028 - 1e-9);
      expect(a.raioFora - p.externo).toBeLessThan(0.01 + 1e-9);
    });
  }

  // LIMITAÇÃO da arena radial (medir-parede.ts não muda): o anel das saídas (meio da parede medida) passa além dos lados de um polígono, onde o mapa é 0, e a
  // "saída" medida ali é só o contorno acabando. Hexágonos: as 6 saídas estão nos centros dos lados (altura 0); octógono: 4 de 5 (a de 310°, de 8,5°, é um vão
  // de verdade)
  it('as saídas dos hexágonos e do octógono são, em quase todas, o anel fora do contorno (altura ~0 no anel), não vãos entre paredes', () => {
    const casos: [string, number][] = [['hexagono-fixed', 6], ['hexagono-flatbottom', 6], ['caneruyank-octogono', 4]];
    for (const [id, esperadas] of casos) {
      const g = compilarEstadio(id, dados), anel = medirParede(g).anel;
      const noAnel = compilarArena(id, dados).saidas.filter((s) => alturaNaGrade(g, anel * Math.cos(s.angulo), anel * Math.sin(s.angulo)) * 1000 < 1.5);
      expect(noAnel, id).toHaveLength(esperadas);
    }
  });

  it('o chão sobe do centro para a borda (r 50 → 100 → 150 mm) em todos', () => {
    for (const id of IDS) {
      const g = compilarEstadio(id, dados);
      const h = (r: number): number => alturaNaGrade(g, r / 1000, 0.0001);
      expect(h(100), id).toBeGreaterThan(h(50));
      expect(h(150), id).toBeGreaterThan(h(100));
    }
  });

  it('cada estádio tem cor (piso, parede e topo) com a fonte dita; sem paleta o estádio cai no degradê por altura', () => {
    for (const id of IDS) {
      const p = PALETAS_ESTADIO[id]!;
      expect(p, id).toBeDefined();
      for (const c of [p.piso, p.parede, p.topo]) {
        expect(c).toBeGreaterThan(0);
        expect(c).toBeLessThanOrEqual(0xffffff);
      }
      expect(p.fonte.length).toBeGreaterThan(20);
    }
    for (const id of IDS) expect(Object.keys(PALETAS_ESTADIO), id).toContain(id); // claude---(estadios-cor) agora todos têm; ver estadios-cor.test.ts
  });

  it('a visão pinta a malha por zona (centro no piso, topo da parede na cor do topo) e o degradê por altura segue valendo sem paleta', () => {
    const g = compilarEstadio('ds-ice', dados), z = coresDoEstadio('ds-ice', g)!;
    expect(z.interno * 2000).toBeCloseTo(TABELA['ds-ice']!.interno, 0);
    const cor = malhaEstadio(g, 2, false, z).geometry.getAttribute('color'), lado = Math.floor((g.n - 1) / 2) + 1;
    const rgb = (hex: number): THREE.Color => new THREE.Color(hex);
    const noCentro = (lado >> 1) * lado + (lado >> 1);
    expect(cor.getX(noCentro)).toBeCloseTo(rgb(PALETAS_ESTADIO['ds-ice']!.piso).r * 1.15, 2);
    let topo = 0;
    for (let k = 0; k < cor.count; k++) if (Math.abs(cor.getX(k) - rgb(PALETAS_ESTADIO['ds-ice']!.topo).r) < 1e-6) topo++;
    expect(topo).toBeGreaterThan(20); // o topo dos 3 arcos de parede
    expect(coresDoEstadio('sem-paleta', compilarEstadio('bb10', dados))).toBeUndefined(); // claude---(estadios-cor) o bb10 agora tem paleta
    const antes = malhaEstadio(compilarEstadio('bb10', dados), 2).geometry.getAttribute('color');
    expect(antes.getX(0)).toBeCloseTo(0.25, 6); // piso do degradê: t = 0
  });
});

describe('solo curto no centro dos estádios do DS, do Thingiverse e do Tinkercad', () => {
  // ω = 25 rad/s (≈ 240 rpm), parado no centro; o controle é o BB-10 com o mesmo lançamento
  const params = { x: 0, z: 0, inclinacao: 0, direcao: 0, velocidade: 0, omega: 25, alturaQueda: 0.01 };
  for (const id of ['bb10', ...IDS]) {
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

// (Nos hexágonos e no octógono a "saída N" é uma das falsas do anel fora do contorno, ver o teste do anel acima: o caso só prova que o bey sai pelo lado.)
// Lançado para fora a 5 m/s (de r = 120 mm) sai com o fato `saiu`, sem NaN. Onde a parede fecha o caminho o bey volta (medido: DS Normal a 30°, 120°,
// 180°, 300°; Gravel e Ice em vários), então cada caso aponta para um vão (saída medida) ou para um lado em que a parede deixa passar.
describe('saída pelo vão ou por cima da parede', () => {
  const CASOS: [string, number, number | null][] = [
    ['ds-normal', 90, null], ['ds-gravel', 90, null], ['ds-ice', 90, null], ['ds-tournament', 0, null], ['ds-dead-or-alive', 0, null],
    ['hexagono-fixed', 0, 5], ['hexagono-fixed', 150, null], ['hexagono-flatbottom', 60, 1], ['hexagono-flatbottom', 0, 5],
    ['pigworthy-centro', 0, null], ['caneruyank-octogono', 90, 1], ['caneruyank-octogono', 30, null], ['burst-custom', 0, null],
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
