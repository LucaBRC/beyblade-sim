// claude---(giro-visual)
// O giro como o olho vê. A 400–500 rad/s o bey dá ~1,2 volta por quadro a 60 Hz: mostrar o ângulo verdadeiro dá o
// efeito estroboscópico (roda de carroça), que parece giro lento, parado ou ao contrário. Aqui, só na tela:
// - a inclinação (o eixo) continua a da física, quadro a quadro;
// - o ângulo em torno do eixo anda no máximo PASSO_MAX por quadro, no sentido do giro;
// - acima de ARCO_SOLIDO o modelo some e FANTASMAS cópias translúcidas, espalhadas num arco que cresce com o giro até
//   o intervalo entre lâminas (ARCO_MAX), fazem o borrão: o miolo, coberto por todas, fica sólido (COBERTURA); a ponta
//   das lâminas, coberta por poucas, fica translúcida. É o disco borrado de um bey real a 4500 rpm.
// A física, o hash e o replay não mudam (nada aqui escreve no mundo). Tecla G alterna com o ângulo verdadeiro.

import * as THREE from 'three';
import type { Corpo } from '../../sim/corpo.ts';
import { giro } from '../../sim/corpo.ts';

/** rad por quadro do ângulo mostrado */
const PASSO_MAX = 0.5;
/** cópias do borrão e a opacidade somada onde todas se sobrepõem */
const FANTASMAS = 8, COBERTURA = 0.95;
const OPACIDADE = 1 - Math.pow(1 - COBERTURA, 1 / FANTASMAS);
/** arco do borrão no giro cheio (≈ o intervalo entre lâminas de um bey de 3), rad; giro (rad/s) em que chega nele */
const ARCO_MAX = (2 * Math.PI) / 3, GIRO_CHEIO = 300;
/** abaixo deste arco (giro baixo) o modelo sólido volta e o borrão some, rad */
const ARCO_SOLIDO = 0.15;
/** camada que a câmera não desenha: o modelo some sem mexer no `visible` (que é do BeyVisual) */
const ESCONDIDO = 1;

const Y = new THREE.Vector3(0, 1, 0);

interface Rastro { readonly fonte: THREE.Object3D; readonly copias: THREE.Group[]; borrao: boolean }

const camada = (o: THREE.Object3D, n: number): void => { o.traverse((x) => x.layers.set(n)); };

export class GiroVisual {
  ligado = true;
  private readonly cena: THREE.Scene;
  private readonly angulo: number[] = [];
  private readonly rastros = new Map<THREE.Group, Rastro>();
  private readonly e = new THREE.Vector3();
  private readonly inclinacao = new THREE.Quaternion();
  private readonly volta = new THREE.Quaternion();
  private tAnterior = 0;

  constructor(cena: THREE.Scene) { this.cena = cena; }

  /** Depois das poses da física: troca o ângulo em torno do eixo de cada bey. `tRender` = tempo de sim mostrado, s. */
  aplicar(beys: readonly THREE.Group[], corpos: readonly Corpo[], tRender: number): void {
    const dtSim = Math.max(0, tRender - this.tAnterior);
    this.tAnterior = tRender;
    for (const [raiz, r] of this.rastros) if (!beys.includes(raiz)) this.descartar(raiz, r);
    beys.forEach((raiz, lado) => {
      const c = corpos[lado];
      const r = this.rastro(raiz);
      if (!c || !this.ligado) { if (r) this.borrar(r, false); return; }
      const w = c.ativo ? giro(c) : 0;
      const passo = Math.sign(w) * Math.min(Math.abs(w) * dtSim, PASSO_MAX);
      const a = (this.angulo[lado] = ((this.angulo[lado] ?? 0) + passo) % (2 * Math.PI));
      this.e.set(0, 1, 0).applyQuaternion(raiz.quaternion);
      this.inclinacao.setFromUnitVectors(Y, this.e);
      raiz.quaternion.copy(this.inclinacao).multiply(this.volta.setFromAxisAngle(Y, a));
      if (!r) return;
      const arco = ARCO_MAX * Math.min(1, Math.abs(w) / GIRO_CHEIO);
      this.borrar(r, arco > ARCO_SOLIDO);
      r.copias.forEach((g, k) => {
        g.visible = r.borrao && raiz.visible;
        g.position.copy(raiz.position);
        g.quaternion.copy(this.inclinacao).multiply(this.volta.setFromAxisAngle(Y, a - (Math.sign(w) * arco * k) / (FANTASMAS - 1)));
      });
    });
  }

  /** Liga o borrão (o modelo vai para a camada escondida) ou volta o modelo sólido. */
  private borrar(r: Rastro, sim: boolean): void {
    if (r.borrao === sim) return;
    r.borrao = sim;
    camada(r.fonte, sim ? ESCONDIDO : 0);
    if (!sim) for (const g of r.copias) g.visible = false;
  }

  /** As cópias seguem o filho visível da raiz (o modelo quando o glb chega, ou o contorno); refaz quando ele troca. */
  private rastro(raiz: THREE.Group): Rastro | null {
    const fonte = raiz.children.find((o) => o.visible) ?? null;
    const atual = this.rastros.get(raiz);
    if (atual && atual.fonte === fonte) return atual;
    if (atual) this.descartar(raiz, atual);
    if (!fonte) return null;
    const copias = Array.from({ length: FANTASMAS }, () => {
      const g = new THREE.Group(), copia = fonte.clone(true);
      camada(copia, 0);
      copia.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const translucido = (m: THREE.Material): THREE.Material => {
          const x = m.clone();
          x.transparent = true;
          x.opacity = OPACIDADE;
          x.depthWrite = false;
          return x;
        };
        o.material = Array.isArray(o.material) ? o.material.map(translucido) : translucido(o.material as THREE.Material);
      });
      g.add(copia);
      g.visible = false;
      this.cena.add(g);
      return g;
    });
    const r: Rastro = { fonte, copias, borrao: false };
    this.rastros.set(raiz, r);
    return r;
  }

  private descartar(raiz: THREE.Group, r: Rastro): void {
    camada(r.fonte, 0);
    for (const g of r.copias) {
      this.cena.remove(g);
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) for (const m of Array.isArray(o.material) ? o.material : [o.material]) (m as THREE.Material).dispose();
      });
    }
    this.rastros.delete(raiz);
  }
}
