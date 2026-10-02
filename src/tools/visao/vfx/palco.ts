// claude---(vfx)
// Palco do look: fundo, intensidade das luzes da cena e as luzes coloridas da transmissão (uma por bey, no
// canto do estádio) mais a luz do impacto, que acende no ponto do choque e apaga em tempo de parede.

import * as THREE from 'three';
import type { Look } from './looks.ts';

/** Candela no pico da luz de impacto (luz física do three: o estádio tem 0,3 m, então o número é pequeno). */
const PICO_IMPACTO = 0.002;
const PICO_PALCO = 0.04;

export class Palco {
  private readonly cena: THREE.Scene;
  private readonly hemi: THREE.HemisphereLight;
  private readonly sol: THREE.DirectionalLight;
  private readonly luzesDeBey: THREE.PointLight[];
  private readonly impacto = new THREE.PointLight(0xffd9a0, 0, 0.15, 2);
  private readonly fundo = new THREE.Color();
  private forca = 0;

  constructor(cena: THREE.Scene, hemi: THREE.HemisphereLight, sol: THREE.DirectionalLight, cores: readonly number[]) {
    this.cena = cena;
    this.hemi = hemi;
    this.sol = sol;
    this.luzesDeBey = cores.map((c, i) => {
      const l = new THREE.PointLight(c, 0, 0.6, 2);
      l.position.set(i === 0 ? -0.13 : 0.13, 0.09, i === 0 ? 0.05 : -0.05);
      return l;
    });
    cena.add(this.impacto, ...this.luzesDeBey);
  }

  aplicar(look: Look): void {
    this.cena.background = this.fundo.setHex(look.fundo);
    this.hemi.intensity = look.hemi;
    this.sol.intensity = look.sol;
    for (const l of this.luzesDeBey) l.intensity = PICO_PALCO * look.luzes;
    if (look.luzes === 0) { this.forca = 0; this.impacto.intensity = 0; }
  }

  /** `luz` 0..1 (do nível) acende a luz do impacto em (x, y, z). */
  acender(luz: number, x: number, y: number, z: number): void {
    if (luz <= this.forca) return;
    this.forca = luz;
    this.impacto.position.set(x, y + 0.012, z);
  }

  passo(dtReal: number): void {
    this.forca *= Math.exp(-18 * dtReal);
    if (this.forca < 1e-3) this.forca = 0;
    this.impacto.intensity = PICO_IMPACTO * this.forca;
  }
}
