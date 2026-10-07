// claude---(selecao-c)
// O bey inteiro em 3D, girando devagar (1 volta a cada 12 s), nos dois painéis do topo do layout C. Um renderer só (um contexto WebGL) desenha
// os dois beys, um depois do outro, e copia cada quadro para o canvas 2D do lado. Enquadra pela caixa do modelo (a esfera que gira em torno do
// eixo do bey), então nada sai do quadro em nenhum ângulo. Sem .glb, o lado avisa e o painel mostra o retrato gerado.
// claude---(comparacao-3d) O MESMO renderer e o MESMO `Modelos` desenham também a vista de lado da comparação do Tab (`vistaDeLado`, só enquanto o Tab está
// aberto): um contexto só e cada glb parseado uma vez. As vistas (giro-vista.ts) dividem o canvas do renderer pelo viewport; o Tab não cria nem solta GPU.
import * as THREE from 'three';
import { Modelos } from '../../modelos-batalha.ts';
import { FOV, GIRO_DE_LADO, GIRO_DO_TOPO, VistaGiro } from './giro-vista.ts';
import type { FonteDeLado } from './giro-vista.ts';

/** claude---(comparacao-3d) o que o Giro3D cria de fora (canvas, renderer WebGL e o `Modelos`); os testes trocam por falsos, sem GPU nem DOM. */
export interface Fabricas {
  readonly canvas: (largura: number, altura: number) => HTMLCanvasElement;
  readonly renderer: () => THREE.WebGLRenderer;
  readonly modelos: (renderer: THREE.WebGLRenderer) => Modelos;
}
const FABRICAS_REAIS: Fabricas = {
  canvas: (largura, altura) => Object.assign(document.createElement('canvas'), { width: largura, height: altura }),
  renderer: () => new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }),
  modelos: (r) => new Modelos(r),
};

export class Giro3D {
  readonly canvases: readonly [HTMLCanvasElement, HTMLCanvasElement];
  /** o modelo de `id` no `lado` chegou (ok) ou não existe (!ok) */
  aoPronto: (lado: 0 | 1, id: string, ok: boolean) => void = () => {};
  /** claude---(comparacao-3d) a vista de lado da comparação do Tab (desligada até o Tab abrir), no mesmo renderer */
  readonly vistaDeLado: FonteDeLado;
  private renderer: THREE.WebGLRenderer | null = null;
  private modelos: Modelos | null = null;
  private readonly cena = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.001, 5);
  private readonly topo: VistaGiro;
  private readonly lado: VistaGiro;
  private readonly fabricas: Fabricas;
  private ativo = false;

  constructor(fabricas: Partial<Fabricas> = {}) {
    this.fabricas = { ...FABRICAS_REAIS, ...fabricas };
    this.topo = new VistaGiro(GIRO_DO_TOPO, true, this.fabricas.canvas);
    this.lado = new VistaGiro(GIRO_DE_LADO, false, this.fabricas.canvas);
    this.canvases = this.topo.canvases;
    this.topo.aoPronto = (lado, id, ok) => this.aoPronto(lado, id, ok);
    const lado = this.lado;
    this.vistaDeLado = {
      canvases: lado.canvases,
      escutar: (f) => { lado.aoPronto = f; },
      mostrar: (l, id, token) => lado.mostrar(l, id, this.garantir().modelos, token),
      ativar: (on) => { lado.ativa = on; if (!on) lado.limpar(); },
    };
    this.cena.add(new THREE.HemisphereLight(0xffffff, 0x334455, 1.1));
    const sol = new THREE.DirectionalLight(0xffffff, 1.6);
    sol.position.set(0.3, 1, 0.4);
    this.cena.add(sol);
  }

  /** O renderer tem o tamanho da maior vista; cada vista desenha no seu viewport (canto de baixo) e o quadro é copiado dali. */
  private garantir(): { renderer: THREE.WebGLRenderer; modelos: Modelos } {
    if (!this.renderer || !this.modelos) {
      const r = this.fabricas.renderer();
      r.setPixelRatio(1);
      r.setSize(Math.max(GIRO_DO_TOPO.largura, GIRO_DE_LADO.largura), Math.max(GIRO_DO_TOPO.altura, GIRO_DE_LADO.altura), false);
      r.setScissorTest(true);
      r.toneMapping = THREE.ACESFilmicToneMapping;
      r.setClearColor(0x000000, 0);
      this.renderer = r;
      this.modelos = this.fabricas.modelos(r);
    }
    return { renderer: this.renderer, modelos: this.modelos };
  }

  /** Põe o bey `id` no `lado` dos painéis do topo (carrega o .glb na primeira vez, para todas as vistas). */
  mostrar(lado: 0 | 1, id: string): void { this.topo.mostrar(lado, id, this.garantir().modelos); }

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

  /** Solta o contexto WebGL (a tela foi descartada). Esquece os modelos: eles levam o ambiente do contexto que morreu. */
  liberar(): void {
    this.ativo = false;
    this.renderer?.dispose();
    this.renderer?.forceContextLoss();
    this.renderer = null; this.modelos = null;
    this.topo.limpar(); // claude---(comparacao-3d) o `mostrar` seguinte recarrega no contexto novo
    this.lado.limpar(); this.lado.ativa = false;
  }

  private desenhar(): void {
    const r = this.renderer;
    if (!r) return;
    const s = performance.now() / 1000;
    for (const v of [this.topo, this.lado]) {
      if (!v.ativa) continue;
      const { largura: w, altura: h } = v.o;
      r.setViewport(0, 0, w, h);
      r.setScissor(0, 0, w, h);
      for (const lado of [0, 1] as const) {
        const c = v.canvases[lado].getContext('2d'), obj = v.posicionar(lado, s, this.camera);
        if (!c || !obj) continue;
        this.cena.add(obj);
        r.render(this.cena, this.camera);
        this.cena.remove(obj);
        c.clearRect(0, 0, w, h);
        c.drawImage(r.domElement, 0, r.domElement.height - h, w, h, 0, 0, w, h); // o viewport do WebGL começa embaixo
      }
    }
  }
}
