// claude---(giro-visual)
// O giro como o olho vê. A 400–500 rad/s o bey dá ~1,2 volta por quadro a 60 Hz: mostrar o ângulo verdadeiro dá o
// efeito estroboscópico (roda de carroça), que parece giro lento, parado ou ao contrário. Aqui, só na tela:
// - a inclinação (o eixo) continua a da física, quadro a quadro;
// - o ângulo em torno do eixo anda no máximo PASSO_MAX por quadro, no sentido do giro, abaixo do limite em que o padrão
//   das lâminas se confunde;
// - FANTASMAS cópias translúcidas atrás no arco fazem o borrão de movimento, mais longo quanto maior o giro.
// A física, o hash e o replay não mudam (nada aqui escreve no mundo). Tecla G alterna com o ângulo verdadeiro.

import * as THREE from 'three';
import type { Corpo } from '../../sim/corpo.ts';
import { giro } from '../../sim/corpo.ts';

/** rad por quadro; um bey de 3–4 lâminas se repete a cada 90–120°: acima de ~0,6 rad por quadro o olho perde o sentido */
const PASSO_MAX = 0.5;
/** cópias do borrão */
const FANTASMAS = 4;
/** arco total do borrão no giro cheio, rad, e o giro (rad/s) em que ele chega no máximo */
const ARCO_MAX = 1.2, GIRO_CHEIO = 300;
const OPACIDADE = 0.32;

const Y = new THREE.Vector3(0, 1, 0);

interface Rastro { readonly fonte: THREE.Object3D; readonly copias: THREE.Group[] }

export class GiroVisual {
  ligado = true;
  private readonly angulo: number[] = [];
  private readonly rastros = new Map<THREE.Group, Rastro>();
  private readonly e = new THREE.Vector3();
  private readonly inclinacao = new THREE.Quaternion();
  private readonly volta = new THREE.Quaternion();

  private readonly cena: THREE.Scene;

  constructor(cena: THREE.Scene) { this.cena = cena; }

  /** Depois das poses da física: troca o ângulo em torno do eixo de cada bey. `dtSim` = tempo de sim mostrado no quadro. */
  aplicar(beys: readonly THREE.Group[], corpos: readonly Corpo[], dtSim: number): void {
    for (const [raiz, r] of this.rastros) if (!beys.includes(raiz)) this.descartar(raiz, r);
    beys.forEach((raiz, lado) => {
      const c = corpos[lado];
      const r = this.rastro(raiz);
      if (!c || !this.ligado) { for (const g of r?.copias ?? []) g.visible = false; return; }
      const w = c.ativo ? giro(c) : 0;
      const passo = Math.sign(w) * Math.min(Math.abs(w) * dtSim, PASSO_MAX);
      const a = (this.angulo[lado] = ((this.angulo[lado] ?? 0) + passo) % (2 * Math.PI));
      this.e.set(0, 1, 0).applyQuaternion(raiz.quaternion);
      this.inclinacao.setFromUnitVectors(Y, this.e);
      raiz.quaternion.copy(this.inclinacao).multiply(this.volta.setFromAxisAngle(Y, a));
      if (!r) return;
      const arco = ARCO_MAX * Math.min(1, Math.abs(w) / GIRO_CHEIO);
      r.copias.forEach((g, k) => {
        g.visible = raiz.visible && arco > 0.02;
        g.position.copy(raiz.position);
        g.quaternion.copy(this.inclinacao).multiply(this.volta.setFromAxisAngle(Y, a - Math.sign(w) * arco * (k + 1) / FANTASMAS));
      });
    });
  }

  /** As cópias seguem o filho visível da raiz (o modelo quando o glb chega, ou o contorno); refaz quando ele troca. */
  private rastro(raiz: THREE.Group): Rastro | null {
    const fonte = raiz.children.find((o) => o.visible) ?? null;
    const atual = this.rastros.get(raiz);
    if (atual && atual.fonte === fonte) return atual;
    if (atual) this.descartar(raiz, atual);
    if (!fonte) return null;
    const copias = Array.from({ length: FANTASMAS }, (_, k) => {
      const g = new THREE.Group(), copia = fonte.clone(true);
      copia.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const translucido = (m: THREE.Material): THREE.Material => {
          const x = m.clone();
          x.transparent = true;
          x.opacity = OPACIDADE * (1 - k / FANTASMAS);
          x.depthWrite = false;
          return x;
        };
        o.material = Array.isArray(o.material) ? o.material.map(translucido) : translucido(o.material as THREE.Material);
      });
      g.add(copia);
      this.cena.add(g);
      return g;
    });
    const r = { fonte, copias };
    this.rastros.set(raiz, r);
    return r;
  }

  private descartar(raiz: THREE.Group, r: Rastro): void {
    for (const g of r.copias) {
      this.cena.remove(g);
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) for (const m of Array.isArray(o.material) ? o.material : [o.material]) (m as THREE.Material).dispose();
      });
    }
    this.rastros.delete(raiz);
  }
}
