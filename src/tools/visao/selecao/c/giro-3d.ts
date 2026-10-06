// claude---(selecao-c)
// O bey inteiro em 3D, girando devagar (1 volta a cada 12 s), nos dois painéis do topo do layout C. Um renderer só (um contexto WebGL) desenha
// os dois beys, um depois do outro, e copia cada quadro para o canvas 2D do lado. Enquadra pela caixa do modelo (a esfera que gira em torno do
// eixo do bey), então nada sai do quadro em nenhum ângulo. Sem .glb, o lado avisa e o painel mostra o retrato gerado.
import * as THREE from 'three';
import { Modelos } from '../../modelos-batalha.ts';

const SEGUNDOS_POR_VOLTA = 12;
const ELEVACAO = (35 * Math.PI) / 180; // a mesma vista 3/4 das fotos da grade
const FOV = 30;
const FOLGA = 1.1; // 10% de margem em volta da esfera
const LADO = 480; // px do canvas de cada lado (o painel mostra em ~200 px: sobra para tela de 4K)

interface Alvo { id: string; obj: THREE.Object3D | null; centroY: number; distancia: number }

export class Giro3D {
  readonly canvases: readonly [HTMLCanvasElement, HTMLCanvasElement];
  /** o modelo de `id` no `lado` chegou (ok) ou não existe (!ok) */
  aoPronto: (lado: 0 | 1, id: string, ok: boolean) => void = () => {};
  private renderer: THREE.WebGLRenderer | null = null;
  private modelos: Modelos | null = null;
  private readonly cena = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.001, 5);
  private readonly alvos: [Alvo, Alvo] = [{ id: '', obj: null, centroY: 0, distancia: 1 }, { id: '', obj: null, centroY: 0, distancia: 1 }];
  private ativo = false;

  constructor() {
    this.canvases = [this.novoCanvas(), this.novoCanvas()];
    this.cena.add(new THREE.HemisphereLight(0xffffff, 0x334455, 1.1));
    const sol = new THREE.DirectionalLight(0xffffff, 1.6);
    sol.position.set(0.3, 1, 0.4);
    this.cena.add(sol);
  }

  private novoCanvas(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = c.height = LADO;
    return c;
  }

  private garantir(): { renderer: THREE.WebGLRenderer; modelos: Modelos } {
    if (!this.renderer || !this.modelos) {
      const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      r.setPixelRatio(1);
      r.setSize(LADO, LADO, false);
      r.toneMapping = THREE.ACESFilmicToneMapping;
      r.setClearColor(0x000000, 0);
      this.renderer = r;
      this.modelos = new Modelos(r);
    }
    return { renderer: this.renderer, modelos: this.modelos };
  }

  /** Põe o bey `id` no `lado` (carrega o .glb na primeira vez). */
  mostrar(lado: 0 | 1, id: string): void {
    const a = this.alvos[lado];
    if (a.id === id) return;
    a.id = id; a.obj = null;
    this.canvases[lado]!.getContext('2d')?.clearRect(0, 0, LADO, LADO); // sem o bey antigo parado enquanto o novo carrega
    void this.garantir().modelos.carregar(id).then((glb) => {
      if (a.id !== id) return; // chegou tarde: o dono já escolheu outro
      if (!glb) { this.aoPronto(lado, id, false); return; }
      const obj = glb.clone(true);
      const caixa = new THREE.Box3().setFromObject(obj);
      const rx = Math.max(Math.abs(caixa.min.x), Math.abs(caixa.max.x)), rz = Math.max(Math.abs(caixa.min.z), Math.abs(caixa.max.z));
      const hy = (caixa.max.y - caixa.min.y) / 2;
      const raio = Math.sqrt(rx * rx + rz * rz + hy * hy); // a esfera em torno do eixo de giro: cobre o bey em qualquer ângulo
      a.centroY = (caixa.max.y + caixa.min.y) / 2;
      a.distancia = (raio / Math.sin((FOV / 2) * Math.PI / 180)) * FOLGA;
      a.obj = obj;
      this.aoPronto(lado, id, true);
    }).catch((e: unknown) => { console.warn('bey 3D da seleção:', e); this.aoPronto(lado, id, false); });
  }

  iniciar(): void {
    if (this.ativo) return;
    this.ativo = true;
    const quadro = (): void => {
      if (!this.ativo) return;
      if (!this.canvases[0].isConnected) { this.liberar(); return; } // a tela foi refeita (toggle, combos): solta o contexto WebGL
      this.desenhar();
      requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro);
  }

  parar(): void { this.ativo = false; }

  /** Solta o contexto WebGL (a tela foi descartada). */
  liberar(): void {
    this.ativo = false;
    this.renderer?.dispose();
    this.renderer?.forceContextLoss();
    this.renderer = null; this.modelos = null;
  }

  private desenhar(): void {
    if (!this.renderer) return;
    const giro = ((performance.now() / 1000) / SEGUNDOS_POR_VOLTA) * 2 * Math.PI;
    this.alvos.forEach((a, lado) => {
      const c = this.canvases[lado]!.getContext('2d');
      if (!c || !a.obj) return;
      a.obj.rotation.y = giro;
      this.cena.add(a.obj);
      this.camera.position.set(0, a.centroY + a.distancia * Math.sin(ELEVACAO), a.distancia * Math.cos(ELEVACAO));
      this.camera.lookAt(0, a.centroY, 0);
      this.renderer!.render(this.cena, this.camera);
      this.cena.remove(a.obj);
      c.clearRect(0, 0, LADO, LADO);
      c.drawImage(this.renderer!.domElement, 0, 0);
    });
  }
}
