// claude---(vfx-quarks)
// Testes da direção Partículas (quarks) e da camada three.quarks.

import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { PARTICULAS_QUARKS } from '../../src/tools/visao/vfx/direcoes/quarks.ts';
import type { Lance } from '../../src/tools/visao/vfx/direcoes/direcao.ts';
import { FilaQuarks } from '../../src/tools/visao/vfx/quarks/fila.ts';
import { CamadaQuarks } from '../../src/tools/visao/vfx/quarks/camada-quarks.ts';

const lanceBase = (sobrepor: Partial<Lance> = {}): Lance => ({
  x: 0.05, y: 0.02, z: -0.04,
  nx: 1, ny: 0, nz: 0,
  lado: 0, cor: [1, 0, 0], outra: [0, 0, 1],
  classe: 'metal', vel: 1.5, vx: 0.8, vz: 0.6,
  piso: 0.01,
  ...sobrepor,
});

describe('direção Partículas (quarks)', () => {
  it('identidade: nome, sigla Q, sem bloom e fita no piso', () => {
    expect(PARTICULAS_QUARKS.sigla).toBe('Q');
    expect(PARTICULAS_QUARKS.nome).toBe('Partículas (quarks)');
    expect(PARTICULAS_QUARKS.palco.bloom).toBeNull();
    expect(PARTICULAS_QUARKS.fitaNoPiso).toBe(true);
  });

  it('choque: leve não causa tremor; forte dá acento curto de 1,2 mm; fortíssimo tem ritmo de 2,8 mm', () => {
    const l = lanceBase();
    expect(PARTICULAS_QUARKS.choque({} as never, l, 1)).toBe(0);
    expect(PARTICULAS_QUARKS.choque({} as never, l, 3)).toBeCloseTo(0.0012, 5);
    expect(PARTICULAS_QUARKS.choque({} as never, l, 4)).toBeCloseTo(0.0028, 5);
  });

  it('borracha reduz tremor do choque', () => {
    const lBorracha = lanceBase({ classe: 'borracha' });
    expect(PARTICULAS_QUARKS.choque({} as never, lBorracha, 4)).toBeCloseTo(0.0028 * 0.7, 5);
  });

  it('ring out vs sleep out: ring out pede tremor de 1,8 mm; sleep out não causa tremor', () => {
    const l = lanceBase();
    expect(PARTICULAS_QUARKS.ringOut({} as never, l)).toBeCloseTo(0.0018, 5);
    expect(PARTICULAS_QUARKS.parou({} as never, l)).toBe(0);
  });
});

describe('CamadaQuarks', () => {
  it('cria BatchedRenderer e os 9 sistemas na cena', () => {
    const cena = new THREE.Scene();
    const camada = new CamadaQuarks(cena);
    expect(camada.batchedRenderer).toBeDefined();
    expect(camada.sistemas.todos).toHaveLength(9);
    expect(camada.vivas).toBe(0);
    camada.dispose();
  });

  it('processa choque de metal gerando faíscas e clarão', () => {
    const cena = new THREE.Scene();
    const fila = new FilaQuarks();
    const camada = new CamadaQuarks(cena, fila);
    camada.ativar(true);

    fila.enfileirar({ tipo: 'choque', lance: lanceBase(), nivel: 4 });
    camada.passo(0.016);

    expect(camada.sistemas.faiscas.particleNum).toBeGreaterThan(0);
    expect(camada.sistemas.clarao.particleNum).toBeGreaterThan(0);
    expect(camada.sistemas.corte.particleNum).toBeGreaterThan(0);
    expect(camada.sistemas.estrelas.particleNum).toBeGreaterThan(0);
    expect(camada.sistemas.queimado.particleNum).toBeGreaterThan(0);

    camada.dispose();
  });

  it('choque de borracha gera fumaça e detritos sem corte nem queimado', () => {
    const cena = new THREE.Scene();
    const fila = new FilaQuarks();
    const camada = new CamadaQuarks(cena, fila);
    camada.ativar(true);

    fila.enfileirar({ tipo: 'choque', lance: lanceBase({ classe: 'borracha' }), nivel: 4 });
    camada.passo(0.016);

    expect(camada.sistemas.fumaca.particleNum).toBeGreaterThan(0);
    expect(camada.sistemas.detrito.particleNum).toBeGreaterThan(0);
    expect(camada.sistemas.corte.particleNum).toBe(0);
    expect(camada.sistemas.queimado.particleNum).toBe(0);

    camada.dispose();
  });

  it('respeita o teto máximo de partículas vivas', () => {
    const cena = new THREE.Scene();
    const fila = new FilaQuarks();
    const camada = new CamadaQuarks(cena, fila);
    camada.ativar(true);

    for (let i = 0; i < 50; i++) {
      fila.enfileirar({ tipo: 'choque', lance: lanceBase(), nivel: 4 });
    }
    camada.passo(0.016);

    expect(camada.vivas).toBeLessThanOrEqual(1500);

    camada.dispose();
  });

  it('quando desativada fica invisível e limpa as partículas', () => {
    const cena = new THREE.Scene();
    const fila = new FilaQuarks();
    const camada = new CamadaQuarks(cena, fila);
    camada.ativar(true);

    fila.enfileirar({ tipo: 'choque', lance: lanceBase(), nivel: 3 });
    camada.passo(0.016);
    expect(camada.batchedRenderer.visible).toBe(true);

    camada.ativar(false);
    expect(camada.batchedRenderer.visible).toBe(false);
    expect(camada.vivas).toBe(0);

    camada.dispose();
  });
});
