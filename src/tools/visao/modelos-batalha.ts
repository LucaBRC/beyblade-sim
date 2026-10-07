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
export { modelosDosLados } from './modelo-do-modo.ts'; // claude---(modos-malhas) junto do BeyVisual: o main.ts não tem linha para outro import

export type ModoVisual = 'modelo' | 'contorno';

/** claude---(desempenho-modelos) contagem para medir (também em `window.__modelosStats`): Modelos criados, chamadas a `carregar`, e cargas
 *  de verdade (fetch + parse), no total e por id */
export const ESTATISTICA_MODELOS = { instancias: 0, chamadas: 0, cargas: 0, parses: 0, porId: {} as Record<string, number> };
if (typeof window !== 'undefined') (window as unknown as { __modelosStats: unknown }).__modelosStats = ESTATISTICA_MODELOS;

/** Quem entrega o glb parseado (o GLTFLoader, ou o `CacheDeGlb`). */
export interface FonteDeGlb { loadAsync(url: string): Promise<{ scene: THREE.Object3D }> }

/** A cena com a geometria e as texturas divididas e os materiais copiados: cada `Modelos` põe o envMap do SEU contexto WebGL nos dele. */
function copiaComMateriais(cena: THREE.Object3D): THREE.Object3D {
  const c = cena.clone(true);
  c.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.material = Array.isArray(o.material) ? o.material.map((m: THREE.Material) => m.clone()) : (o.material as THREE.Material).clone();
  });
  return c;
}

/**
 * claude---(desempenho-modelos) O glb parseado UMA vez por arquivo, para todos os `Modelos` (a batalha, os painéis do topo, os retratos): antes cada um
 * baixava e parseava o mesmo glb (até 3x), e o parse caía no meio do passeio pela seleção. A geometria e as texturas são divididas; o material é copiado por
 * `Modelos` porque o envMap (um render target do PMREM) mora no contexto que o gerou. Falhou: sai do cache, a próxima chamada tenta de novo.
 */
export class CacheDeGlb implements FonteDeGlb {
  private readonly arquivos = new Map<string, Promise<{ scene: THREE.Object3D }>>();
  private readonly carregador: FonteDeGlb;

  constructor(carregador: FonteDeGlb = new GLTFLoader()) { this.carregador = carregador; }

  loadAsync(url: string): Promise<{ scene: THREE.Object3D }> {
    let p = this.arquivos.get(url);
    if (!p) {
      ESTATISTICA_MODELOS.parses++;
      p = this.carregador.loadAsync(url);
      this.arquivos.set(url, p);
      p.catch(() => { this.arquivos.delete(url); });
    }
    return p.then((glb) => ({ scene: copiaComMateriais(glb.scene) }));
  }
}

/** o cache de glb da página: o que todo `Modelos` usa quando não recebe outro */
export const CACHE_GLB = new CacheDeGlb();

/** Reflexo do ambiente no metal; só nos materiais do glb (a cena, o estádio e os looks de VFX ficam como estavam). */
const INTENSIDADE_AMBIENTE = 1;

export class Modelos {
  private readonly carregador: FonteDeGlb;
  private readonly ambiente: THREE.Texture | null;
  private readonly cache = new Map<string, Promise<THREE.Object3D | null>>();
  /** claude---(vfx-desempenho) compila os shaders do glb antes de ele entrar na cena (Vfx.aquecer); o contorno cobre a espera */
  preparar: ((o: THREE.Object3D) => Promise<void>) | null = null;
  /** claude---(oficina-tela) combo da Oficina (id `combo-*`, sem glb próprio): montado das peças (oficina/modelo-combo.ts); a ponte liga */
  static montarCombo: ((id: string) => Promise<THREE.Object3D | null>) | null = null;

  /** claude---(comparacao-3d) `renderer` null e um `carregador` falso só nos testes (sem WebGL): o cache e a contagem de cargas são os mesmos */
  constructor(renderer: THREE.WebGLRenderer | null, carregador: FonteDeGlb = CACHE_GLB) {
    this.carregador = carregador;
    ESTATISTICA_MODELOS.instancias++;
    this.ambiente = renderer ? new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture : null;
  }

  /** O glb do bey (uma vez só); null se faltar ou falhar, com aviso no console. claude---(modos-malhas) Com `modelo` (o glb do modo escolhido,
   *  modelo-do-modo.ts), pede só public/modelos/<modelo>.glb; faltou: o de fábrica, sem aviso (o glb de modo não é obrigatório no pacote). */
  carregar(id: string, modelo: string | null = null): Promise<THREE.Object3D | null> {
    ESTATISTICA_MODELOS.chamadas++;
    if (modelo !== null) { // claude---(modos-malhas)
      let v = this.cache.get(modelo);
      if (!v) { v = this.carregador.loadAsync(`/modelos/${modelo}.glb`).then((g) => this.vestir(g), () => this.carregar(id)); this.cache.set(modelo, v); }
      return v;
    }
    const combo = id.startsWith('combo-') && Modelos.montarCombo; // claude---(oficina-tela) sem cache: o combo salvo de novo troca as peças
    let p = combo ? undefined : this.cache.get(id);
    if (!p) {
      ESTATISTICA_MODELOS.cargas++; ESTATISTICA_MODELOS.porId[id] = (ESTATISTICA_MODELOS.porId[id] ?? 0) + 1;
      p = (
        combo ? combo(id).then(
          (cena) => { if (!cena) throw new Error('nenhuma peça com malha'); return { scene: cena }; }
        ) : this.carregador.loadAsync(`/modelos/${id}.glb`)
      ).then((glb) => this.vestir(glb)).catch((e: unknown) => {
        console.warn(`modelo ${id}.glb indisponível (${e instanceof Error ? e.message : String(e)}); uso o contorno da física`);
        return null;
      });
      if (!combo) this.cache.set(id, p);
    }
    return p;
  }

  /** O reflexo do ambiente nos materiais do glb e os shaders compilados antes de ele entrar na cena. */
  private async vestir(glb: { scene: THREE.Object3D }): Promise<THREE.Object3D> {
    glb.scene.traverse((o) => {
      const m = o instanceof THREE.Mesh ? (o.material as THREE.Material | THREE.Material[]) : null;
      for (const x of Array.isArray(m) ? m : m ? [m] : []) {
        if (x instanceof THREE.MeshStandardMaterial && this.ambiente) { x.envMap = this.ambiente; x.envMapIntensity = INTENSIDADE_AMBIENTE; }
      }
    });
    if (this.preparar) await this.preparar(glb.scene); // claude---(vfx-desempenho) os clones dividem os materiais
    return glb.scene;
  }
}

/** Um bey na cena: `raiz` leva a pose do corpo; dentro dela, o contorno da física e (quando chega) o modelo. */
export class BeyVisual {
  readonly raiz = new THREE.Group();
  private readonly contorno: THREE.Group;
  private modelo: THREE.Object3D | null = null;
  private modo: ModoVisual = 'modelo';

  /** claude---(modos-malhas) `modelo`: o glb do modo escolhido (modelo-do-modo.ts); null, o de fábrica */
  constructor(spec: BeySpec, id: string, cor: number, modelos: Modelos, modo: ModoVisual, modelo: string | null = null) {
    this.contorno = grupoBey(spec, cor);
    this.raiz.add(this.contorno);
    this.modo = modo;
    this.aplicar();
    void modelos.carregar(id, modelo).then((m) => {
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
