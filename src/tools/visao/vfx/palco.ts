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
  private readonly cantos: THREE.Vector3[]; // claude---(impacto-arena) onde as luzes de bey ficam nos looks de transmissão
  private base = { hemi: 1, sol: 1 };

  constructor(cena: THREE.Scene, hemi: THREE.HemisphereLight, sol: THREE.DirectionalLight, cores: readonly number[]) {
    this.cena = cena;
    this.hemi = hemi;
    this.sol = sol;
    this.luzesDeBey = cores.map((c, i) => {
      const l = new THREE.PointLight(c, 0, 0.6, 2);
      l.position.set(i === 0 ? -0.13 : 0.13, 0.09, i === 0 ? 0.05 : -0.05);
      return l;
    });
    this.cantos = this.luzesDeBey.map((l) => l.position.clone()); // claude---(impacto-arena)
    cena.add(this.impacto, ...this.luzesDeBey);
  }

  aplicar(look: Look): void {
    this.cena.background = this.fundo.setHex(look.fundo);
    this.hemi.intensity = look.hemi;
    this.sol.intensity = look.sol;
    this.base = { hemi: look.hemi, sol: look.sol }; // claude---(impacto-arena)
    this.luzesDeBey.forEach((l, i) => { l.intensity = PICO_PALCO * look.luzes; l.position.copy(this.cantos[i]!); });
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

  // claude---(impacto-arena) o look de impacto usa as MESMAS 3 luzes (nenhuma luz nova: o número de luzes entra na chave do
  // programa de shader e recompilaria todo material iluminado): as de bey seguem o bey, a do impacto ilumina a poça.
  /** Blackout do fim: multiplica a intensidade do look (1 = normal). */
  escurecer(fatorHemi: number, fatorSol: number): void { this.hemi.intensity = this.base.hemi * fatorHemi; this.sol.intensity = this.base.sol * fatorSol; }
  /** A luz do bey `lado` em (x, y, z), candela. */
  luzDeBey(lado: number, x: number, y: number, z: number, cd: number): void {
    const l = this.luzesDeBey[lado];
    if (l) { l.position.set(x, y, z); l.intensity = cd; }
  }
  /** A luz do impacto, direto (sem o decaimento do `passo`; quem chama depois do `passo` decide), candela. */
  luzDoImpacto(cd: number, x: number, y: number, z: number): void { this.impacto.intensity = cd; this.impacto.position.set(x, y, z); }
}
