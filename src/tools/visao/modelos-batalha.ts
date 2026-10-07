// claude---(visao-glb)
// Os modelos bonitos (public/modelos/<bey>.glb, pipeline:modelos) na tela de batalha. O glb vem em metros, Y para cima,
// eixo de giro em x = z = 0 e y = 0 no FUNDO da ponta (a pilha de compilar-bey.ts). O corpo da física tem a origem no
// centro de massa, a `spec.l` acima do fundo da ponta: o modelo desce `l` dentro do grupo, como o contorno em contorno-malha.ts.
// A rotação e a posição vêm só do grupo (estado do corpo); nada aqui anima.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { BeySpec } from '../../sim/bey-spec.ts';
import { grupoBey } from './contorno-malha.ts';

export type ModoVisual = 'modelo' | 'contorno';

/** Reflexo do ambiente no metal; só nos materiais do glb (a cena, o estádio e os looks de VFX ficam como estavam). */
const INTENSIDADE_AMBIENTE = 1;

export class Modelos {
  private readonly carregador: Pick<GLTFLoader, 'loadAsync'>;
  private readonly ambiente: THREE.Texture | null;
  private readonly cache = new Map<string, Promise<THREE.Object3D | null>>();
  /** claude---(vfx-desempenho) compila os shaders do glb antes de ele entrar na cena (Vfx.aquecer); o contorno cobre a espera */
  preparar: ((o: THREE.Object3D) => Promise<void>) | null = null;
  /** claude---(oficina-tela) combo da Oficina (id `combo-*`, sem glb próprio): montado das peças (oficina/modelo-combo.ts); a ponte liga */
  static montarCombo: ((id: string) => Promise<THREE.Object3D | null>) | null = null;

  /** claude---(comparacao-3d) `renderer` null e um `carregador` falso só nos testes (sem WebGL): o cache e a contagem de cargas são os mesmos */
  constructor(renderer: THREE.WebGLRenderer | null, carregador: Pick<GLTFLoader, 'loadAsync'> = new GLTFLoader()) {
    this.carregador = carregador;
    this.ambiente = renderer ? new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture : null;
  }

  /** O glb do bey (uma vez só); null se faltar ou falhar, com aviso no console. */
  carregar(id: string): Promise<THREE.Object3D | null> {
    const combo = id.startsWith('combo-') && Modelos.montarCombo; // claude---(oficina-tela) sem cache: o combo salvo de novo troca as peças
    let p = combo ? undefined : this.cache.get(id);
    if (!p) {
      p = (
        combo ? combo(id).then(
          (cena) => { if (!cena) throw new Error('nenhuma peça com malha'); return { scene: cena }; }
        ) : this.carregador.loadAsync(`/modelos/${id}.glb`)
      ).then(async (glb) => {
        glb.scene.traverse((o) => {
          const m = o instanceof THREE.Mesh ? (o.material as THREE.Material | THREE.Material[]) : null;
          for (const x of Array.isArray(m) ? m : m ? [m] : []) {
            if (x instanceof THREE.MeshStandardMaterial && this.ambiente) { x.envMap = this.ambiente; x.envMapIntensity = INTENSIDADE_AMBIENTE; }
          }
        });
        if (this.preparar) await this.preparar(glb.scene); // claude---(vfx-desempenho) os clones dividem os materiais
        return glb.scene;
      }).catch((e: unknown) => {
        console.warn(`modelo ${id}.glb indisponível (${e instanceof Error ? e.message : String(e)}); uso o contorno da física`);
        return null;
      });
      if (!combo) this.cache.set(id, p);
    }
    return p;
  }
}

/** Um bey na cena: `raiz` leva a pose do corpo; dentro dela, o contorno da física e (quando chega) o modelo. */
export class BeyVisual {
  readonly raiz = new THREE.Group();
  private readonly contorno: THREE.Group;
  private modelo: THREE.Object3D | null = null;
  private modo: ModoVisual = 'modelo';

  constructor(spec: BeySpec, id: string, cor: number, modelos: Modelos, modo: ModoVisual) {
    this.contorno = grupoBey(spec, cor);
    this.raiz.add(this.contorno);
    this.modo = modo;
    this.aplicar();
    void modelos.carregar(id).then((m) => {
      if (!m) return;
      this.modelo = m.clone(true); // geometria e materiais compartilhados
      this.modelo.position.y = -spec.l; // y = 0 do glb (fundo da ponta) cai em −l no quadro do corpo
      this.raiz.add(this.modelo);
      this.aplicar();
    });
  }

  definirModo(modo: ModoVisual): void { this.modo = modo; this.aplicar(); }

  /** O contorno aparece no modo contorno, ou no modo modelo enquanto o glb não chegou (ou faltou). */
  private aplicar(): void {
    this.contorno.visible = this.modo === 'contorno' || this.modelo === null;
    if (this.modelo) this.modelo.visible = this.modo === 'modelo';
  }
}
