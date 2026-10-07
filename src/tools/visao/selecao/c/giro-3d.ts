// claude---(selecao-c)
// O bey inteiro em 3D, girando devagar (1 volta a cada 12 s), nos dois painéis do topo do layout C. Um renderer só (um contexto WebGL) desenha
// os dois beys, um depois do outro, e copia cada quadro para o canvas 2D do lado. Enquadra pela caixa do modelo (a esfera que gira em torno do
// eixo do bey), então nada sai do quadro em nenhum ângulo. Sem .glb, o lado avisa e o painel mostra o retrato gerado.
// claude---(comparacao-3d) as mesmas peças servem à comparação do Tab (vista de lado, canvas retangular): `OpcoesGiro3D` muda elevação, tempo da volta,
// tamanho e enquadramento; sem opções vale o de sempre (os painéis do topo não mudam).
import * as THREE from 'three';
import { Modelos } from '../../modelos-batalha.ts';

const FOV = 30;

export interface OpcoesGiro3D {
  readonly elevacaoGraus: number;
  readonly segundosPorVolta: number;
  readonly largura: number; // px do canvas (o painel mostra em ~200 px: sobra para tela de 4K)
  readonly altura: number;
  /** 'esfera': cobre o bey em qualquer ângulo; 'lado': o corpo de lado, pela altura e pelo raio (mais perto) */
  readonly enquadrar: 'esfera' | 'lado';
}
/** os painéis do topo: a mesma vista 3/4 das fotos da grade, 1 volta a cada 12 s */
export const GIRO_DO_TOPO: OpcoesGiro3D = { elevacaoGraus: 35, segundosPorVolta: 12, largura: 480, altura: 480, enquadrar: 'esfera' };
/** a comparação do Tab: de lado, com leve elevação para ver a ponta, rotação lenta; o canvas tem a proporção da célula da foto (670 × 140 no palco) */
export const GIRO_DE_LADO: OpcoesGiro3D = { elevacaoGraus: 12, segundosPorVolta: 16, largura: 1000, altura: 209, enquadrar: 'lado' };

/** Raios (m) do modelo em torno do eixo de giro e a altura da caixa; `raio` = o alcance real em volta do eixo (pelos vértices), se medido. */
export interface Medidas { readonly rx: number; readonly rz: number; readonly altura: number; readonly raio?: number }

/** O maior alcance horizontal (em volta do eixo vertical) de qualquer vértice do modelo: o raio da roda, em qualquer ângulo da volta. */
export function raioEmTornoDoEixo(obj: THREE.Object3D): number {
  let max2 = 0;
  const v = new THREE.Vector3();
  obj.updateWorldMatrix(true, true);
  obj.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const p = o.geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); max2 = Math.max(max2, v.x * v.x + v.z * v.z); }
  });
  return Math.sqrt(max2);
}

/** A distância da câmera ao centro do bey para ele caber no quadro, pela vertical do FOV e pelo `aspecto` largura/altura. */
export function distanciaDaCamera(m: Medidas, o: Pick<OpcoesGiro3D, 'enquadrar' | 'elevacaoGraus'>, aspecto: number): number {
  const tanV = Math.tan((FOV / 2) * Math.PI / 180), meia = m.altura / 2;
  if (o.enquadrar === 'esfera') return (Math.sqrt(m.rx * m.rx + m.rz * m.rz + meia * meia) / Math.sin((FOV / 2) * Math.PI / 180)) * 1.1; // 10% de margem
  const e = (o.elevacaoGraus * Math.PI) / 180, r = m.raio ?? Math.hypot(m.rx, m.rz); // r: a roda inteira, em qualquer ângulo da volta
  const vertical = meia * Math.cos(e) + r * Math.sin(e); // a metade da altura vista, com o disco da roda inclinado
  return (Math.max(vertical / tanV, r / (tanV * aspecto)) + r * 0.5) * 1.06; // + r/2: o lado da roda que vem para perto da câmera (a borda é mais baixa)
}

interface Alvo { id: string; obj: THREE.Object3D | null; centroY: number; distancia: number }
const alvoVazio = (): Alvo => ({ id: '', obj: null, centroY: 0, distancia: 1 });

export class Giro3D {
  readonly canvases: readonly [HTMLCanvasElement, HTMLCanvasElement];
  /** o modelo de `id` no `lado` chegou (ok) ou não existe (!ok) */
  aoPronto: (lado: 0 | 1, id: string, ok: boolean) => void = () => {};
  private renderer: THREE.WebGLRenderer | null = null;
  private modelos: Modelos | null = null;
  private readonly cena = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private alvos: [Alvo, Alvo] = [alvoVazio(), alvoVazio()];
  private ativo = false;
  private readonly o: OpcoesGiro3D;

  constructor(opcoes: OpcoesGiro3D = GIRO_DO_TOPO) {
    this.o = opcoes;
    this.camera = new THREE.PerspectiveCamera(FOV, opcoes.largura / opcoes.altura, 0.001, 5);
    this.canvases = [this.novoCanvas(), this.novoCanvas()];
    this.cena.add(new THREE.HemisphereLight(0xffffff, 0x334455, 1.1));
    const sol = new THREE.DirectionalLight(0xffffff, 1.6);
    sol.position.set(0.3, 1, 0.4);
    this.cena.add(sol);
  }

  private novoCanvas(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = this.o.largura; c.height = this.o.altura;
    return c;
  }

  private garantir(): { renderer: THREE.WebGLRenderer; modelos: Modelos } {
    if (!this.renderer || !this.modelos) {
      const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      r.setPixelRatio(1);
      r.setSize(this.o.largura, this.o.altura, false);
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
    this.canvases[lado]!.getContext('2d')?.clearRect(0, 0, this.o.largura, this.o.altura); // sem o bey antigo parado enquanto o novo carrega
    void this.garantir().modelos.carregar(id).then((glb) => {
      if (a.id !== id) return; // chegou tarde: o dono já escolheu outro
      if (!glb) { this.aoPronto(lado, id, false); return; }
      const obj = glb.clone(true);
      const caixa = new THREE.Box3().setFromObject(obj);
      const rx = Math.max(Math.abs(caixa.min.x), Math.abs(caixa.max.x)), rz = Math.max(Math.abs(caixa.min.z), Math.abs(caixa.max.z));
      a.centroY = (caixa.max.y + caixa.min.y) / 2;
      const raio = this.o.enquadrar === 'lado' ? { raio: raioEmTornoDoEixo(obj) } : {}; // só a vista de lado precisa do alcance exato
      a.distancia = distanciaDaCamera({ rx, rz, altura: caixa.max.y - caixa.min.y, ...raio }, this.o, this.o.largura / this.o.altura);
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

  /** Solta o contexto WebGL (a tela foi descartada, ou a comparação fechou). Esquece os modelos: eles levam o ambiente do contexto que morreu. */
  liberar(): void {
    this.ativo = false;
    this.renderer?.dispose();
    this.renderer?.forceContextLoss();
    this.renderer = null; this.modelos = null;
    this.alvos = [alvoVazio(), alvoVazio()]; // claude---(comparacao-3d) o `mostrar` seguinte recarrega no contexto novo
  }

  private desenhar(): void {
    if (!this.renderer) return;
    const giro = ((performance.now() / 1000) / this.o.segundosPorVolta) * 2 * Math.PI;
    const elevacao = (this.o.elevacaoGraus * Math.PI) / 180;
    this.alvos.forEach((a, lado) => {
      const c = this.canvases[lado]!.getContext('2d');
      if (!c || !a.obj) return;
      a.obj.rotation.y = giro;
      this.cena.add(a.obj);
      this.camera.position.set(0, a.centroY + a.distancia * Math.sin(elevacao), a.distancia * Math.cos(elevacao));
      this.camera.lookAt(0, a.centroY, 0);
      this.renderer!.render(this.cena, this.camera);
      this.cena.remove(a.obj);
      c.clearRect(0, 0, this.o.largura, this.o.altura);
      c.drawImage(this.renderer!.domElement, 0, 0);
    });
  }
}
