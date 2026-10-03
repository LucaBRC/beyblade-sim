// claude---(giro-visual)
// O giro como o olho vê. A 400–500 rad/s o bey dá ~1,2 volta por quadro a 60 Hz: mostrar o ângulo verdadeiro dá o
// efeito estroboscópico (roda de carroça), que parece giro lento, parado ou ao contrário. Aqui, só na tela:
// - a inclinação (o eixo) continua a da física, quadro a quadro;
// - o ângulo em torno do eixo anda no máximo PASSO_MAX por quadro, sempre no sentido do giro.
// O borrão por cópias translúcidas foi tentado e saiu (03-10-2026): o bey virava um vulto de vidro, com o estádio
// aparecendo através. Um borrão de verdade pede shader de motion blur (frente de VFX).
// A física, o hash e o replay não mudam (nada aqui escreve no mundo). Tecla G alterna com o ângulo verdadeiro.

import * as THREE from 'three';
import type { Corpo } from '../../sim/corpo.ts';
import { giro } from '../../sim/corpo.ts';

/** rad por quadro do ângulo mostrado */
const PASSO_MAX = 0.5;

const Y = new THREE.Vector3(0, 1, 0);

export class GiroVisual {
  ligado = true;
  private readonly angulo: number[] = [];
  private readonly e = new THREE.Vector3();
  private readonly inclinacao = new THREE.Quaternion();
  private readonly volta = new THREE.Quaternion();
  private tAnterior = 0;

  /** Depois das poses da física: troca o ângulo em torno do eixo de cada bey. `tRender` = tempo de sim mostrado, s. */
  aplicar(beys: readonly THREE.Group[], corpos: readonly Corpo[], tRender: number): void {
    const dtSim = Math.max(0, tRender - this.tAnterior);
    this.tAnterior = tRender;
    if (!this.ligado) return;
    beys.forEach((raiz, lado) => {
      const c = corpos[lado];
      if (!c) return;
      const w = c.ativo ? giro(c) : 0;
      const passo = Math.sign(w) * Math.min(Math.abs(w) * dtSim, PASSO_MAX);
      const a = (this.angulo[lado] = ((this.angulo[lado] ?? 0) + passo) % (2 * Math.PI));
      this.e.set(0, 1, 0).applyQuaternion(raiz.quaternion);
      this.inclinacao.setFromUnitVectors(Y, this.e);
      raiz.quaternion.copy(this.inclinacao).multiply(this.volta.setFromAxisAngle(Y, a));
    });
  }
}
