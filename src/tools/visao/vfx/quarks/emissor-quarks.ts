// claude---(vfx-quarks)
// Emissor que converte pedidos de efeito em partículas nos ParticleSystems pré-alocados.

import * as THREE from 'three';
import type { ParticleSystem } from 'three.quarks';
import type { Lance } from '../direcoes/direcao.ts';
import type { Nivel } from '../niveis.ts';
import type { ColecaoSistemasQuarks } from './sistemas.ts';

const TETO_TOTAL = 1500;
const TETO_SISTEMA = 450;
const QTD_FAISCAS = [0, 8, 18, 36, 72];
const RAIO_CLARAO = [0, 0.014, 0.02, 0.028, 0.038];
const RAIO_ANEL = [0, 0, 0.012, 0.018, 0.024];

const mLocal = new THREE.Matrix4();
const mPonto = new THREE.Matrix4();
const mPiso = new THREE.Matrix4();
const vDir = new THREE.Vector3();
const vUp = new THREE.Vector3(0, 1, 0);
const vZero = new THREE.Vector3(0, 0, 0);

export function contarVivas(s: ColecaoSistemasQuarks): number {
  let total = 0;
  for (const ps of s.todos) total += ps.particleNum;
  return total;
}

export function disparar(ps: ParticleSystem, count: number, mat: THREE.Matrix4, vivas: number): number {
  if (vivas >= TETO_TOTAL || count <= 0) return 0;
  const disp = Math.min(count, TETO_SISTEMA - ps.particleNum, TETO_TOTAL - vivas);
  if (disp <= 0) return 0;
  (ps as unknown as { normalMatrix: THREE.Matrix3 }).normalMatrix.getNormalMatrix(mat);
  (ps as unknown as { spawn: (n: number, s: unknown, m: THREE.Matrix4) => void }).spawn(disp, ps.emissionState, mat);
  return disp;
}

export function emitirChoque(s: ColecaoSistemasQuarks, l: Lance, n: Nivel, vivas: number): void {
  vDir.set(l.nx, l.ny + 0.35, l.nz).normalize();
  mLocal.lookAt(vZero, vDir, vUp);
  mLocal.setPosition(l.x, l.y, l.z);
  mPonto.makeTranslation(l.x, l.y, l.z);
  mPiso.makeTranslation(l.x, l.piso + 0.001, l.z);

  if (l.classe === 'borracha') {
    (s.fumaca.startColor as unknown as { color: THREE.Vector4 }).color.set(0.18, 0.18, 0.2, 0.8);
    disparar(s.fumaca, 4 + 4 * n, mLocal, vivas);
    (s.detrito.startColor as unknown as { color: THREE.Vector4 }).color.set(0.24, 0.24, 0.24, 1);
    disparar(s.detrito, 2 * n, mLocal, vivas);
    if (n >= 3) disparar(s.anel, 1, mPiso, vivas);
    return;
  }

  (s.faiscas.startColor as unknown as { color: THREE.Vector4 }).color.set(1, 1, 1, 1);
  disparar(s.faiscas, QTD_FAISCAS[n] ?? 6, mLocal, vivas);

  (s.clarao.startSize as unknown as { value: number }).value = RAIO_CLARAO[n] ?? 0.02;
  disparar(s.clarao, 1, mPonto, vivas);

  if (n >= 2) {
    (s.anel.startSize as unknown as { value: number }).value = RAIO_ANEL[n] ?? 0.015;
    disparar(s.anel, 1, mPiso, vivas);
  }

  if (n >= 3) {
    disparar(s.corte, 1, mPonto, vivas);
    disparar(s.estrelas, n === 4 ? 10 : 4, mPonto, vivas);
    (s.fumaca.startColor as unknown as { color: THREE.Vector4 }).color.set(0.85, 0.85, 0.9, 0.35);
    disparar(s.fumaca, n === 4 ? 8 : 4, mPiso, vivas);
  }

  if (n === 4) {
    mPiso.makeTranslation(l.x, l.piso + 0.0006, l.z);
    disparar(s.queimado, 1, mPiso, vivas);
    (s.detrito.startColor as unknown as { color: THREE.Vector4 }).color.set(0.38, 0.38, 0.42, 1);
    disparar(s.detrito, 8, mLocal, vivas);
  }
}

export function emitirParede(s: ColecaoSistemasQuarks, l: Lance, n: Nivel, dt: number, vivas: number): void {
  vDir.set(l.nx * 0.4 + l.vx, l.ny * 0.4 + 0.2, l.nz * 0.4 + l.vz).normalize();
  mLocal.lookAt(vZero, vDir, vUp);
  mLocal.setPosition(l.x, l.y, l.z);
  mPonto.makeTranslation(l.x, l.y, l.z);

  const metal = l.classe === 'metal' || l.classe === 'misto';
  if (dt === 0) {
    if (metal) {
      disparar(s.faiscas, 16, mLocal, vivas);
      if (n >= 2) disparar(s.clarao, 1, mPonto, vivas);
    } else {
      (s.fumaca.startColor as unknown as { color: THREE.Vector4 }).color.set(0.88, 0.88, 0.92, 0.3);
      disparar(s.fumaca, 6, mLocal, vivas);
    }
  } else if (metal) {
    const qtd = Math.min(4, Math.round(80 * dt));
    if (qtd > 0) disparar(s.faiscas, qtd, mLocal, vivas);
  } else {
    const qtd = Math.min(2, Math.round(16 * dt));
    if (qtd > 0) {
      (s.fumaca.startColor as unknown as { color: THREE.Vector4 }).color.set(0.88, 0.88, 0.92, 0.25);
      disparar(s.fumaca, qtd, mLocal, vivas);
    }
  }
}

export function emitirAtrito(s: ColecaoSistemasQuarks, l: Lance, dt: number, vivas: number): void {
  const qtd = Math.min(3, Math.round(32 * dt));
  if (qtd <= 0) return;
  mPonto.makeTranslation(l.x, l.y, l.z);
  disparar(s.faiscas, qtd, mPonto, vivas);
}

export function emitirVoo(s: ColecaoSistemasQuarks, l: Lance, forca: number, dt: number, vivas: number): void {
  if (forca < 0.03 || l.vel < 0.15) return;
  const intensidade = forca * forca;
  const qtd = Math.min(3, Math.round(20 * intensidade * dt * 60));
  if (qtd <= 0) return;
  (s.rastro.startColor as unknown as { color: THREE.Vector4 }).color.set(l.cor[0], l.cor[1], l.cor[2], 0.85 * intensidade);
  mPonto.makeTranslation(l.x, l.y, l.z);
  disparar(s.rastro, qtd, mPonto, vivas);
}

export function emitirPouso(s: ColecaoSistemasQuarks, l: Lance, vivas: number): void {
  const nPuffs = 8;
  (s.fumaca.startColor as unknown as { color: THREE.Vector4 }).color.set(0.82, 0.83, 0.87, 0.28);
  for (let i = 0; i < nPuffs; i++) {
    const a = (i / nPuffs) * 2 * Math.PI;
    mPiso.makeTranslation(l.x + Math.cos(a) * 0.012, l.y + 0.001, l.z + Math.sin(a) * 0.012);
    disparar(s.fumaca, 1, mPiso, vivas);
  }
}

export function emitirRingOut(s: ColecaoSistemasQuarks, l: Lance, vivas: number): void {
  mPonto.makeTranslation(l.x, l.y, l.z);
  (s.clarao.startSize as unknown as { value: number }).value = 0.045;
  disparar(s.clarao, 1, mPonto, vivas);
  disparar(s.faiscas, 22, mPonto, vivas);
  (s.fumaca.startColor as unknown as { color: THREE.Vector4 }).color.set(0.82, 0.83, 0.87, 0.45);
  disparar(s.fumaca, 16, mPonto, vivas);
  (s.detrito.startColor as unknown as { color: THREE.Vector4 }).color.set(0.35, 0.35, 0.38, 1);
  disparar(s.detrito, 12, mPonto, vivas);
}

export function emitirParou(s: ColecaoSistemasQuarks, l: Lance, vivas: number): void {
  mPiso.makeTranslation(l.x, l.piso + 0.001, l.z);
  (s.fumaca.startColor as unknown as { color: THREE.Vector4 }).color.set(0.82, 0.83, 0.87, 0.22);
  disparar(s.fumaca, 4, mPiso, vivas);
}
