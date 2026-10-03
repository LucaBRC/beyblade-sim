// claude---(vfx)
// A camada instanciada (three sem renderer): a matriz de cada partícula sai orientada como deve (faísca na
// velocidade, anel na normal), a contagem acompanha o pool e a cor aditiva some com a idade.
import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { CamadaInstanciada } from '../../src/tools/visao/vfx/camada.ts';
import { Pool, novoMolde } from '../../src/tools/visao/vfx/pool.ts';

const col = (m: Float32Array, k: number, c: number): number[] => [m[k * 16 + c * 4], m[k * 16 + c * 4 + 1], m[k * 16 + c * 4 + 2]] as number[];
const comp = (v: number[]): number => Math.hypot(v[0]!, v[1]!, v[2]!);
const ponto = (a: number[], b: number[]): number => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
const mk = (p: Pool, modo: 'faisca' | 'esfera' | 'anel', aditiva: boolean) =>
  new CamadaInstanciada(p, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), modo, aditiva);

describe('camada instanciada', () => {
  it('faísca: o eixo X da matriz aponta na velocidade, com o comprimento da partícula, e a base é ortogonal', () => {
    const p = new Pool(4), m = novoMolde(), c = mk(p, 'faisca', true);
    m.vx = 0; m.vy = 3; m.vz = 4; m.tam0 = 0.01; m.tam1 = 0.01; m.x = 1; m.y = 2; m.z = 3; p.emitir(m);
    c.escrever();
    const a = c.malha.instanceMatrix.array as Float32Array;
    const x = col(a, 0, 0), y = col(a, 0, 1), z = col(a, 0, 2);
    expect(c.malha.count).toBe(1);
    expect(comp(x)).toBeCloseTo(0.01, 6);
    expect(x[1]! / comp(x)).toBeCloseTo(0.6, 5);
    expect(x[2]! / comp(x)).toBeCloseTo(0.8, 5);
    expect(ponto(x, y)).toBeCloseTo(0, 9);
    expect(ponto(x, z)).toBeCloseTo(0, 9);
    expect(ponto(y, z)).toBeCloseTo(0, 9);
    expect([a[12], a[13], a[14], a[15]]).toEqual([1, 2, 3, 1]);
  });
  it('faísca parada ou vertical não gera base degenerada', () => {
    const p = new Pool(4), m = novoMolde(), c = mk(p, 'faisca', true);
    m.vy = 5; p.emitir(m); m.vy = 0; p.emitir(m);
    c.escrever();
    const a = c.malha.instanceMatrix.array as Float32Array;
    for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) expect(Number.isFinite(comp(col(a, k, i)))).toBe(true);
    expect(comp(col(a, 0, 1))).toBeGreaterThan(0);
    expect(comp(col(a, 1, 1))).toBeGreaterThan(0);
  });
  it('anel: o eixo Z da matriz é a normal, com o raio como escala', () => {
    const p = new Pool(2), m = novoMolde(), c = mk(p, 'anel', true);
    m.nx = 0; m.ny = 1; m.nz = 0; m.tam0 = 0.02; m.tam1 = 0.02; p.emitir(m);
    c.escrever();
    const a = c.malha.instanceMatrix.array as Float32Array;
    const z = col(a, 0, 2);
    expect(z[0]).toBeCloseTo(0, 9);
    expect(z[1]).toBeCloseTo(0.02, 7);
    expect(comp(col(a, 0, 0))).toBeCloseTo(0.02, 7);
    expect(comp(col(a, 0, 1))).toBeCloseTo(0.02, 7);
  });
  it('a contagem acompanha o pool, esconde a malha vazia e a cor aditiva some até 0 no fim da vida', () => {
    const p = new Pool(4), m = novoMolde(), c = mk(p, 'esfera', true);
    c.escrever();
    expect(c.malha.visible).toBe(false);
    m.vida = 1; m.r = 2; m.g = 1; m.b = 0.5; p.emitir(m);
    c.escrever();
    const cor = (c.malha.instanceColor as THREE.InstancedBufferAttribute).array as Float32Array;
    expect([cor[0], cor[1], cor[2]]).toEqual([2, 1, 0.5]);
    p.atualizar(0.75);
    c.escrever();
    expect(cor[0]).toBeCloseTo(0.5, 6);
    p.atualizar(0.5);
    c.escrever();
    expect(c.malha.count).toBe(0);
  });
  it('faísca balística (grav > 0) esfria (azul cai mais rápido), rastro de giro (grav = 0) mantém a cor proporcional', () => {
    const p = new Pool(2), m = novoMolde(), c = mk(p, 'faisca', true);

    // faísca balística
    m.vida = 1; m.r = 1; m.g = 1; m.b = 1; m.grav = 5;
    p.emitir(m);

    // rastro de giro / lançamento
    m.vida = 1; m.r = 1; m.g = 1; m.b = 1; m.grav = 0;
    p.emitir(m);

    p.atualizar(0.5); // Meia vida (t = 0.5), o multiplicador base de idade é 0.5
    c.escrever();

    const cor = (c.malha.instanceColor as THREE.InstancedBufferAttribute).array as Float32Array;
    // faísca balística: fB * (1 - t*2.0) = 0; fG * (1 - t*0.8) = 0.6
    expect(cor[0]).toBeCloseTo(0.5, 5);
    expect(cor[1]).toBeCloseTo(0.5 * 0.6, 5);
    expect(cor[2]).toBeCloseTo(0, 5);

    // rastro: cores caem todas juntas
    expect(cor[3]).toBeCloseTo(0.5, 5);
    expect(cor[4]).toBeCloseTo(0.5, 5);
    expect(cor[5]).toBeCloseTo(0.5, 5);
  });
});
