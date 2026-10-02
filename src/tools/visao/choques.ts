// claude---(visao-batalha)
// Marcas de choque: uma bolinha no ponto e uma seta curta na normal, que somem em 0,5 s do tempo da sim.

import * as THREE from 'three';
import type { Vec3 } from '../../core/vec3.ts';

export const DURACAO_CHOQUE = 0.5;
const COMPRIMENTO_SETA = 0.012;

interface Marca { readonly grupo: THREE.Group; readonly materiais: THREE.Material[]; readonly t0: number }

export class Choques {
  readonly grupo = new THREE.Group();
  private marcas: Marca[] = [];

  /** `t`: tempo da sim em que o choque aconteceu, s. */
  adicionar(ponto: Vec3, normal: Vec3, t: number): void {
    const corMat = new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, depthTest: false });
    const corLinha = new THREE.LineBasicMaterial({ color: 0xffe14d, transparent: true, depthTest: false });
    const g = new THREE.Group();
    g.renderOrder = 10;
    const origem = new THREE.Vector3(ponto.x, ponto.y, ponto.z);
    const dir = new THREE.Vector3(normal.x, normal.y, normal.z).normalize();
    const ponta = origem.clone().addScaledVector(dir, COMPRIMENTO_SETA);
    const bola = new THREE.Mesh(new THREE.SphereGeometry(0.0016, 12, 8), corMat);
    bola.position.copy(origem);
    const seta = new THREE.Line(new THREE.BufferGeometry().setFromPoints([origem, ponta]), corLinha);
    const cabeca = new THREE.Mesh(new THREE.ConeGeometry(0.0013, 0.0035, 8), corMat);
    cabeca.position.copy(ponta);
    cabeca.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    g.add(bola, seta, cabeca);
    for (const o of g.children) o.renderOrder = 10;
    this.grupo.add(g);
    this.marcas.push({ grupo: g, materiais: [corMat, corLinha], t0: t });
  }

  /** Apaga o brilho conforme o tempo da sim passa; remove as marcas que acabaram. */
  atualizar(t: number): void {
    this.marcas = this.marcas.filter((m) => {
      const idade = t - m.t0;
      if (idade >= DURACAO_CHOQUE || idade < 0) {
        this.grupo.remove(m.grupo);
        m.grupo.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.Line) o.geometry.dispose(); });
        m.materiais.forEach((x) => x.dispose());
        return false;
      }
      for (const x of m.materiais) x.opacity = 1 - idade / DURACAO_CHOQUE;
      return true;
    });
  }

  limpar(): void { this.atualizar(Infinity); }
}
