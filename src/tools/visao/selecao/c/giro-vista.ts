// claude---(comparacao-3d)
// Uma vista do Giro3D (giro-3d.ts): as opções de câmera, os dois canvases 2D e o bey de cada lado. Não tem renderer nem carrega arquivo: o Giro3D desenha e
// empresta o seu renderer e o seu `Modelos`, então os painéis do topo e a comparação do Tab dividem UM contexto WebGL e cada glb é parseado uma vez. Sem
// WebGL aqui: dá para testar (tests/tools/comparacao-3d.test.ts).
import * as THREE from 'three';

export const FOV = 30;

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

/** Quem entrega o modelo de um bey (o `Modelos` da batalha: cache por id, uma carga por glb). */
export interface Carregador { carregar(id: string): Promise<THREE.Object3D | null> }

/** O que a comparação do Tab vê do Giro3D: os canvases da vista de lado e quatro ações (veja comparacao-3d.ts). */
export interface FonteDeLado {
  readonly canvases: readonly [HTMLCanvasElement, HTMLCanvasElement];
  /** o modelo de `id` no `lado` chegou (ok) ou não existe (!ok); `token` é o que `mostrar` recebeu */
  escutar(f: (lado: 0 | 1, id: string, ok: boolean, token: number) => void): void;
  mostrar(lado: 0 | 1, id: string, token: number): void;
  /** liga ou desliga o desenho desta vista; desligar esquece os beys e ignora o que ainda estava a caminho */
  ativar(on: boolean): void;
}

interface Alvo { id: string; obj: THREE.Object3D | null; centroY: number; distancia: number; token: number }
const alvoVazio = (): Alvo => ({ id: '', obj: null, centroY: 0, distancia: 1, token: 0 });
const canvasDoDocumento = (largura: number, altura: number): HTMLCanvasElement => {
  const c = document.createElement('canvas');
  c.width = largura; c.height = altura;
  return c;
};

export class VistaGiro {
  readonly canvases: readonly [HTMLCanvasElement, HTMLCanvasElement];
  /** o modelo de `id` no `lado` chegou (ok) ou não existe (!ok) */
  aoPronto: (lado: 0 | 1, id: string, ok: boolean, token: number) => void = () => {};
  /** só as vistas ativas são desenhadas (o topo sempre; a comparação, com o Tab aberto) */
  ativa: boolean;
  readonly o: OpcoesGiro3D;
  private alvos: [Alvo, Alvo] = [alvoVazio(), alvoVazio()];

  constructor(o: OpcoesGiro3D, ativa = true, novoCanvas: (largura: number, altura: number) => HTMLCanvasElement = canvasDoDocumento) {
    this.o = o; this.ativa = ativa;
    this.canvases = [novoCanvas(o.largura, o.altura), novoCanvas(o.largura, o.altura)];
  }

  /** Põe o bey `id` no `lado`; o modelo vem do `carregador` (cache dele). Mesmo id = nada a fazer. */
  mostrar(lado: 0 | 1, id: string, carregador: Carregador, token = 0): void {
    const a = this.alvos[lado];
    if (a.id === id) return;
    a.id = id; a.obj = null; a.token = token;
    this.canvases[lado].getContext('2d')?.clearRect(0, 0, this.o.largura, this.o.altura); // sem o bey antigo parado enquanto o novo carrega
    void carregador.carregar(id).then((glb) => {
      if (this.alvos[lado] !== a || a.id !== id) return; // chegou tarde: outro bey no lado, ou a vista foi esvaziada (o Tab fechou)
      if (!glb) { this.aoPronto(lado, id, false, a.token); return; }
      const obj = glb.clone(true);
      const caixa = new THREE.Box3().setFromObject(obj);
      const rx = Math.max(Math.abs(caixa.min.x), Math.abs(caixa.max.x)), rz = Math.max(Math.abs(caixa.min.z), Math.abs(caixa.max.z));
      const raio = this.o.enquadrar === 'lado' ? { raio: raioEmTornoDoEixo(obj) } : {}; // só a vista de lado precisa do alcance exato
      a.centroY = (caixa.max.y + caixa.min.y) / 2;
      a.distancia = distanciaDaCamera({ rx, rz, altura: caixa.max.y - caixa.min.y, ...raio }, this.o, this.o.largura / this.o.altura);
      a.obj = obj;
      this.aoPronto(lado, id, true, a.token);
    }).catch((e: unknown) => {
      if (this.alvos[lado] !== a) return;
      console.warn('bey 3D da seleção:', e);
      this.aoPronto(lado, id, false, a.token);
    });
  }

  /** Esquece os beys e limpa os canvases; uma carga que ainda estava a caminho é ignorada quando chegar. */
  limpar(): void {
    this.alvos = [alvoVazio(), alvoVazio()];
    for (const c of this.canvases) c.getContext('2d')?.clearRect(0, 0, this.o.largura, this.o.altura);
  }

  /** Gira o bey do `lado` para o instante `s` (segundos) e aponta a câmera; devolve o modelo a desenhar (null se ainda não chegou). */
  posicionar(lado: 0 | 1, s: number, camera: THREE.PerspectiveCamera): THREE.Object3D | null {
    const a = this.alvos[lado];
    if (!a.obj) return null;
    const e = (this.o.elevacaoGraus * Math.PI) / 180;
    a.obj.rotation.y = (s / this.o.segundosPorVolta) * 2 * Math.PI;
    camera.aspect = this.o.largura / this.o.altura;
    camera.updateProjectionMatrix();
    camera.position.set(0, a.centroY + a.distancia * Math.sin(e), a.distancia * Math.cos(e));
    camera.lookAt(0, a.centroY, 0);
    return a.obj;
  }
}
