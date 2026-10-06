// claude---(oficina-tela)
// O centro da Oficina (mockup A): o bey em vista explodida vertical, peças separadas no eixo, com o eixo dourado e uma linha-guia
// com o nome de cada peça. As malhas são as reais (malhas-pecas.ts) quando existem; senão um disco simples. Um renderer só,
// criado ao abrir e descartado ao fechar (no Edge headless cada contexto WebGL vivo pesa).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { PecasDoCombo } from '../../../content/oficina-encaixe.ts';
import type { Encaixe } from '../../../content/oficina-pecas.ts';
import { el } from '../selecao/dom.ts';
import type { MalhasPecas } from './malhas-pecas.ts';

export const W = 700, H = 640;
const VAO = 0.011; // m entre as peças
const DE_BAIXO: readonly Encaixe[] = ['tip', 'track', 'metalWheel', 'clearWheel', 'face'];
const RAIO_DISCO: Readonly<Record<Encaixe, number>> = { face: 0.011, clearWheel: 0.02, metalWheel: 0.022, track: 0.01, tip: 0.006 };
export const ROTULO: Readonly<Record<Encaixe, string>> = { face: 'Face', clearWheel: 'Clear Wheel', metalWheel: 'Metal Wheel', track: 'Track', tip: 'Ponta' };

interface Montada { encaixe: Encaixe; obj: THREE.Object3D; y: number; altura: number; raio: number }

export class VistaExplodida {
  readonly raiz: HTMLDivElement;
  private readonly guias: SVGSVGElement;
  private readonly rotulos: HTMLDivElement;
  private readonly malhas: MalhasPecas;
  private renderer: THREE.WebGLRenderer | null = null;
  private readonly cena = new THREE.Scene();
  private readonly giro = new THREE.Group();
  private readonly camera = new THREE.PerspectiveCamera(26, W / H, 0.005, 5);
  private montadas: Montada[] = [];
  private quadro = 0;
  private pedido = 0;
  /** a vista terminou de montar (as capturas esperam isto) */
  pronta = false;

  constructor(malhas: MalhasPecas) {
    this.malhas = malhas;
    this.raiz = el('div', 'of-vista');
    this.guias = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.guias.setAttribute('width', String(W)); this.guias.setAttribute('height', String(H));
    this.rotulos = el('div', 'of-rotulos');
    this.raiz.append(el('div', 'of-eixo'), this.guias, this.rotulos);
    this.cena.add(this.giro, new THREE.HemisphereLight(0xdfe8ff, 0x1a2040, 0.8));
    const sol = new THREE.DirectionalLight(0xffffff, 1.4);
    sol.position.set(0.2, 0.5, 0.35);
    this.cena.add(sol);
  }

  abrir(): void {
    if (this.renderer) return;
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio)); r.setSize(W, H, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.setClearColor(0x000000, 0);
    r.domElement.className = 'of-tela3d';
    this.cena.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
    this.raiz.prepend(r.domElement);
    this.renderer = r;
    const laco = (): void => { this.giro.rotation.y += 0.006; r.render(this.cena, this.camera); this.quadro = requestAnimationFrame(laco); };
    laco();
  }

  fechar(): void {
    cancelAnimationFrame(this.quadro);
    if (!this.renderer) return;
    this.renderer.domElement.remove();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer = null;
  }

  /** Monta as peças do combo (de baixo para cima) e as linhas com os nomes. `nomes`: o texto de cada linha-guia. */
  async mostrar(pecas: PecasDoCombo, nomes: Readonly<Partial<Record<Encaixe, string>>>): Promise<void> {
    const pedido = ++this.pedido;
    this.pronta = false;
    const lista = DE_BAIXO.filter((e) => pecas[e] !== undefined);
    const objs = await Promise.all(lista.map(async (e) => (await this.malhas.peca(e, pecas[e]!)) ?? disco(e)));
    if (pedido !== this.pedido) return; // outra troca chegou antes
    this.giro.clear();
    let y = 0;
    this.montadas = lista.map((encaixe, i) => {
      const obj = objs[i]!, caixa = new THREE.Box3().setFromObject(obj), tam = caixa.getSize(new THREE.Vector3());
      obj.position.y = y;
      this.giro.add(obj);
      const m = { encaixe, obj, y, altura: tam.y, raio: Math.max(tam.x, tam.z) / 2 };
      y += tam.y + VAO;
      return m;
    });
    const topo = y - VAO, alvo = new THREE.Vector3(0, topo / 2, 0);
    const dist = (topo * 0.62) / Math.tan((this.camera.fov * Math.PI) / 360);
    this.camera.position.set(0, alvo.y + dist * 0.28, dist);
    this.camera.lookAt(alvo);
    this.camera.updateMatrixWorld();
    this.desenharGuias(nomes);
    this.pronta = true;
  }

  /** As linhas-guia: do rótulo (à esquerda) até a borda da peça, na altura do meio dela. */
  private desenharGuias(nomes: Readonly<Partial<Record<Encaixe, string>>>): void {
    const tela = (p: THREE.Vector3): [number, number] => { const v = p.clone().project(this.camera); return [(v.x + 1) * W / 2, (1 - v.y) * H / 2]; };
    let svg = '', html = '';
    for (const m of this.montadas) {
      const [x, y] = tela(new THREE.Vector3(-m.raio, m.y + m.altura / 2, 0));
      svg += `<line x1="40" y1="${y.toFixed(1)}" x2="${
        (x - 6).toFixed(1)
      }" y2="${y.toFixed(1)}"/><circle cx="40" cy="${y.toFixed(1)}" r="3.5"/><circle cx="${(x - 6).toFixed(1)}" cy="${y.toFixed(1)}" r="3"/>`;
      html += `<div class="of-rot" style="top:${(y - 30).toFixed(1)}px"><b>${ROTULO[m.encaixe]}</b><small>${nomes[m.encaixe] ?? ''}</small></div>`;
    }
    this.guias.innerHTML = svg;
    this.rotulos.innerHTML = html;
  }
}

/** A peça sem malha: um disco do tamanho típico do encaixe. */
function disco(e: Encaixe): THREE.Object3D {
  const r = RAIO_DISCO[e], h = e === 'metalWheel' ? 0.006 : 0.004;
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r * (e === 'tip' ? 0.4 : 1), h, 48), new THREE.MeshStandardMaterial({ color: 0x5a6390, metalness: 0.6, roughness: 0.4 })
  );
  m.position.y = h / 2;
  const g = new THREE.Group();
  g.add(m);
  return g;
}
