// claude---(leva-lancador-cenario)
// A pose do lançador 3D e do bey antes do 1º tick (lancador-3d/pose.ts) e o tempo da animação (animacao.ts). Puro, sem navegador:
// confere o que o desenho promete (o lançador segura o bey no ponto, acompanha a mira, a empunhadura fica para fora) contra a conta do sim.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { lancar } from '../../src/sim/lancar.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { ATRASO_RECUO_S, ENTRADA_S, PUXAR_M, PUXAR_S, SAIDA_S, entrada, saida } from '../../src/tools/visao/lancador-3d/animacao.ts';
import { FOLGA_TOPO, poseDoLancamento, topoDoBey } from '../../src/tools/visao/lancador-3d/pose.ts';

const dados = await carregarDadosNode();
const ctx = criarContexto(dados);
const rodada = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 7);
const cmd = (lado: 0 | 1) => {
  const c = rodada.mundo.fila.find((x) => x.tipo === 'lancar' && x.corpo === lado); if (c?.tipo !== 'lancar') throw new Error('sem lancar'); return c.params;
};

describe('pose do lançamento: a mesma conta do sim', () => {
  for (const lado of [0, 1] as const) {
    it(`lado ${lado}: o corpo fica onde o sim o põe no tick 0 (posição e orientação)`, () => {
      const params = cmd(lado), spec = rodada.specs[lado];
      const par = poseDoLancamento(params, spec, ctx.chao.altura(params.x, params.z), 0.03);
      const c = criarCorpo(spec); // o que `lancar` faz no tick 0
      lancar(ctx.chao, c, params);
      expect(par.corpo.p.distanceTo(new THREE.Vector3(c.p.x, c.p.y, c.p.z))).toBeLessThan(1e-9);
      const q = new THREE.Quaternion(c.q.x, c.q.y, c.q.z, c.q.w);
      expect(Math.abs(par.corpo.q.dot(q))).toBeGreaterThan(1 - 1e-12);
    });
  }

  it('o lançador fica no alto do bey (no eixo dele), o +x do glb contra a direção da mira e a empunhadura para fora', () => {
    for (const lado of [0, 1] as const) {
      const params = cmd(lado), spec = rodada.specs[lado], topo = 0.031;
      const par = poseDoLancamento(params, spec, ctx.chao.altura(params.x, params.z), topo);
      const eixo = new THREE.Vector3(0, 1, 0).applyQuaternion(par.lancador.q);
      const d = new THREE.Vector3(Math.cos(params.direcao), 0, Math.sin(params.direcao));
      expect(par.lancador.p.clone().sub(par.corpo.p).dot(eixo)).toBeCloseTo(topo + FOLGA_TOPO, 9); // sobre o eixo, a `topo` do centro de massa
      const atras = new THREE.Vector3(1, 0, 0).applyQuaternion(par.lancador.q);
      expect(atras.dot(d)).toBeCloseTo(-Math.cos(params.inclinacao), 9); // o ripper sai para trás da mira (o eixo inclinado para a mira só o inclina junto)
      const cabo = new THREE.Vector3(0, 0, par.lancador.espelhado ? -1 : 1).applyQuaternion(par.lancador.q);
      expect(cabo.x * params.x + cabo.z * params.z).toBeGreaterThan(0); // a empunhadura para fora do estádio, nos dois lados
    }
  });

  it('acompanha a mira: outra direção gira o lançador (a posição do bey não muda)', () => {
    const base = { ...cmd(0), inclinacao: 0 }, spec = rodada.specs[0];
    const a = poseDoLancamento(base, spec, 0, 0.03), b = poseDoLancamento({ ...base, direcao: base.direcao + Math.PI / 2 }, spec, 0, 0.03);
    expect(a.corpo.p.distanceTo(b.corpo.p)).toBeLessThan(1e-12);
    const xa = new THREE.Vector3(1, 0, 0).applyQuaternion(a.lancador.q), xb = new THREE.Vector3(1, 0, 0).applyQuaternion(b.lancador.q);
    expect(xa.dot(xb)).toBeCloseTo(0, 9);
  });

  it('os comandos `lancar` do tick 0 continuam na fila depois dos ticks (o lançador os lê até o fim da saída)', () => {
    const r2 = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 7);
    for (let i = 0; i < 10; i++) avancar(r2, ctx);
    const c = r2.mundo.fila.find((x) => x.tipo === 'lancar' && x.corpo === 0 && x.tick === 0); // continua na fila depois dos ticks
    expect(c).toBeDefined();
  });
});

describe('topo do bey no quadro do corpo', () => {
  it('é o y mais alto das malhas visíveis, no quadro do grupo, mesmo com o grupo inclinado; 0 sem malha', () => {
    const grupo = new THREE.Group(), modelo = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.04)),
    oculto = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.2, 0.01));
    modelo.position.y = -0.01; // a caixa vai de −0,025 a 0,005
    oculto.visible = false;
    grupo.add(modelo, oculto);
    grupo.position.set(0.1, 0.05, -0.02);
    grupo.quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.3);
    expect(topoDoBey(grupo)).toBeCloseTo(0.005, 9);
    expect(topoDoBey(new THREE.Group())).toBe(0);
    expect(compilarBey('storm-pegasus-105rf', dados).l).toBeGreaterThan(0); // o l do spec que o grupo usa
  });
});

describe('animação do lançador', () => {
  it('a entrada desce e aparece; a saída puxa o ripper, sobe, recua e some; os dois se encontram no repouso', () => {
    expect(entrada(0)).toMatchObject({ opacidade: 0, visivel: true });
    expect(entrada(ENTRADA_S)).toMatchObject({ opacidade: 1, subida: 0, ripper: 0 });
    expect(saida(0)).toMatchObject({ ripper: 0, recuo: 0, subida: 0, opacidade: 1, visivel: true }); // continuidade com a entrada completa
    expect(saida(PUXAR_S).ripper).toBeCloseTo(PUXAR_M, 9);
    expect(saida(ATRASO_RECUO_S).recuo).toBe(0);
    expect(saida(SAIDA_S * 0.7).recuo).toBeGreaterThan(0);
    expect(saida(SAIDA_S - 0.001).opacidade).toBeLessThan(0.01);
    expect(saida(SAIDA_S).visivel).toBe(false);
    let anterior = -1;
    for (let t = 0; t < SAIDA_S; t += 0.01) { const r = saida(t).ripper; expect(r).toBeGreaterThanOrEqual(anterior); anterior = r; }
  });
});
