// claude---(leva-lancador-cenario)
// O CÓDIGO DA TELA do lançador 3D e do cenário (CenaExtra, com um Modelos de mentira), no Node:
// - desligado = como antes: nada entra na cena, os grupos dos beys não são tocados, nenhum glb é pedido;
// - ligado: o lançador aparece no tick 0, os beys vão ao ponto de lançamento, o ripper corre no GO e o lançador some;
// - o sim não sente a tela: a rodada com a tela rodando dá os mesmos hashes, a mesma fila e as mesmas poses que a rodada sem ela.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { CenaExtra } from '../../src/tools/visao/cena-extra.ts';
import type { Modelos } from '../../src/tools/visao/modelos-batalha.ts';
import { SAIDA_S } from '../../src/tools/visao/lancador-3d/animacao.ts';
import { CHAVE_CENARIO, CHAVE_LANCADOR_3D } from '../../src/content/visual-ligado.ts';

const dados = await carregarDadosNode();
const ctx = criarContexto(dados);
const A = 'storm-pegasus-105rf', B = 'meteo-l-drago-lw105lf';
const NOVOS = (): THREE.Object3D[] => [new THREE.Group(), new THREE.Group()];

/** Um glb de mentira: um corpo e um nó `ripper`, como o glb do lançador (o dos cenários: uma malha). */
function modelosFalsos(): { modelos: Modelos; pedidos: string[] } {
  const pedidos: string[] = [];
  const modelos = {
    carregar: async (id: string) => {
      pedidos.push(id);
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: 0x2255cc });
      g.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.05), mat));
      const ripper = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.005, 0.01), mat);
      ripper.name = 'ripper';
      g.add(ripper);
      return g;
    },
  } as unknown as Modelos;
  return { modelos, pedidos };
}

const montar = (valores: Record<string, number>) => {
  const { modelos, pedidos } = modelosFalsos();
  const cena = new THREE.Scene();
  const extra = new CenaExtra({ cena, modelos, valor: (k) => valores[k], raio: () => ctx.arena.raioFora });
  return { cena, extra, pedidos };
};
const microtarefas = async (): Promise<void> => { for (let i = 0; i < 5; i++) await Promise.resolve(); };

describe('tela: opções desligadas = como antes', () => {
  it('nenhum glb pedido, nada na cena e os grupos dos beys intocados, com a rodada andando', async () => {
    const { cena, extra, pedidos } = montar({ [CHAVE_LANCADOR_3D]: 0, [CHAVE_CENARIO]: 0 });
    const r = novaRodada(ctx, A, B, 3), beys = NOVOS();
    const antes = beys.map((b) => b.position.clone());
    extra.aoLancar(r, ctx, beys);
    for (let i = 0; i < 40; i++) { extra.quadro(0.016, r, ctx, beys, 0); if (i === 20) for (let k = 0; k < 20; k++) avancar(r, ctx); }
    await microtarefas();
    extra.quadro(0.016, r, ctx, beys, 0);
    expect(pedidos).toEqual([]);
    expect(cena.children.every((c) => !c.visible)).toBe(true);
    beys.forEach((b, i) => { expect(b.position.equals(antes[i]!)).toBe(true); expect(b.quaternion.w).toBe(1); });
  });
});

describe('tela: lançador 3D ligado', () => {
  it('aparece no tick 0 segurando o bey; os beys vão ao ponto de lançamento; no GO o ripper corre e o lançador some', async () => {
    const { cena, extra, pedidos } = montar({ [CHAVE_LANCADOR_3D]: 1, [CHAVE_CENARIO]: 0 });
    const r = novaRodada(ctx, A, B, 3), beys = NOVOS();
    for (const b of beys) b.add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.04))); // o "bey": o alto dele é o piso do suporte
    extra.aoLancar(r, ctx, beys);
    extra.quadro(0.016, r, ctx, beys, 0); // 1º quadro: pede o glb
    await microtarefas();
    for (let i = 0; i < 30; i++) extra.quadro(0.016, r, ctx, beys, 0); // a contagem (tick 0)
    expect(pedidos).toEqual(['lancador']);
    const lancadores = cena.children.filter((c) => c.visible);
    expect(lancadores.length).toBe(2);
    beys.forEach((b, lado) => { // cada bey no ponto do comando `lancar` (x = ±0,12 m)
      expect(Math.abs(b.position.x)).toBeGreaterThan(0.1);
      expect(Math.sign(b.position.x)).toBe(lado === 0 ? 1 : -1);
      expect(b.position.y).toBeGreaterThan(0);
    });
    const ripper = lancadores[0]!.getObjectByName('ripper')!;
    expect(ripper.position.x).toBe(0);
    avancar(r, ctx); // o GO: o 1º tick
    let maxRipper = 0, t = 0;
    while (lancadores[0]!.visible && t < 2) { extra.quadro(0.016, r, ctx, beys, 1); maxRipper = Math.max(maxRipper, ripper.position.x); t += 0.016; }
    expect(maxRipper).toBeGreaterThan(0.15); // o ripper foi puxado
    expect(t).toBeGreaterThan(SAIDA_S - 0.05); // e o lançador ficou à vista pelo tempo da saída
    expect(t).toBeLessThan(SAIDA_S + 0.1);
    expect(lancadores.every((l) => !l.visible)).toBe(true);
  });

  it('o sim não sente a tela: mesmos hashes, fila e poses com a tela rodando a cada tick (2000 ticks)', async () => {
    const { extra } = montar({ [CHAVE_LANCADOR_3D]: 1, [CHAVE_CENARIO]: 4 });
    const comTela = novaRodada(ctx, A, B, 9), semTela = novaRodada(ctx, A, B, 9), beys = NOVOS();
    extra.aoLancar(comTela, ctx, beys);
    extra.quadro(0.016, comTela, ctx, beys, 0);
    await microtarefas();
    const ctxA = criarContexto(dados), ctxB = criarContexto(dados);
    for (let i = 0; i < 2000; i++) {
      avancar(comTela, ctxA); avancar(semTela, ctxB);
      extra.quadro(0.0005, comTela, ctxA, beys, i === 0 ? 0 : 1);
    }
    expect(comTela.gravacao!.hashes.length).toBe(2);
    expect(comTela.gravacao!.hashes).toEqual(semTela.gravacao!.hashes);
    expect(comTela.mundo.fila).toEqual(semTela.mundo.fila);
    comTela.mundo.corpos.forEach((c, i) => { expect(c.p).toEqual(semTela.mundo.corpos[i]!.p); expect(c.q).toEqual(semTela.mundo.corpos[i]!.q); });
  });
});

describe('tela: cenário', () => {
  it('só pede o glb da opção escolhida, põe o grupo fora do estádio e escala a parede para 8 raios', async () => {
    const valores: Record<string, number> = { [CHAVE_LANCADOR_3D]: 0, [CHAVE_CENARIO]: 0 };
    const { cena, extra, pedidos } = montar(valores);
    const r = novaRodada(ctx, A, B, 3), beys = NOVOS();
    extra.quadro(0.016, r, ctx, beys, 0);
    expect(pedidos).toEqual([]);
    valores[CHAVE_CENARIO] = 3;
    extra.quadro(0.016, r, ctx, beys, 0);
    await microtarefas();
    expect(pedidos).toEqual(['cenario-bg3']);
    const grupo = cena.children[0] as THREE.Group; // sem o lançador ligado, o cenário é o único grupo da cena
    expect(grupo.visible).toBe(true);
    expect(grupo.scale.x).toBeCloseTo(8 * ctx.arena.raioFora, 9);
    expect(grupo.position.y).toBeCloseTo(ctx.mesa!.altura - 0.0305, 9); // sob o tampo da mesa
    let basicos = 0;
    grupo.traverse(
      (o) => {
        if (o instanceof THREE.Mesh) {
          expect(o.material).toBeInstanceOf(THREE.MeshBasicMaterial); expect((o.material as THREE.Material).side).toBe(THREE.DoubleSide); basicos++;
        }
      }
    );
    expect(basicos).toBeGreaterThan(0);
    valores[CHAVE_CENARIO] = 0;
    extra.quadro(0.016, r, ctx, beys, 0);
    expect(grupo.visible).toBe(false);
  });
});
