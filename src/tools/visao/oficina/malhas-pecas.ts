// claude---(oficina-tela)
// As malhas de cada peça para a Oficina. claude---(oficina-visual) Cada peça tem o glb dela, pintado (public/modelos/pecas/<prefixo><id>.glb,
// pipeline/gerar-pecas.ts; prefixo da categoria: fo- face, cw- clear wheel, mw- roda, tr- track, bo- ponta), com o nó na origem (a
// translação da pilha de um bey é somada por quem monta o combo). Fallback: o nó da peça no glb do bey NATIVO dela (o do combo oficial,
// src/core/peca-nativa.ts, não o primeiro por id) e depois dos outros beys de fábrica que a usam, na pilha daquele bey (public/modelos/<bey>.glb).
// A peça sai centrada no eixo e com o fundo em y = 0. Sem nenhum glb: null, e a vista usa um disco simples.
// Também as fotos da grade (um renderer offscreen por lote, descartado no fim, como fotos-beys.ts).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Dados } from '../../../content/carregar.ts';
import type { Encaixe } from '../../../content/oficina-pecas.ts';
import { beyNativo } from '../../../core/peca-nativa.ts'; // claude---(oficina-visual)

const PREFIXO: Readonly<Record<Encaixe, string>> = { face: 'fo-', clearWheel: 'cw-', metalWheel: 'mw-', track: 'tr-', tip: 'bo-' };

export class MalhasPecas {
  private readonly carregador = new GLTFLoader();
  private readonly glbs = new Map<string, Promise<THREE.Object3D | null>>();
  private readonly fotos = new Map<string, string | null>();
  private fila: Promise<void> = Promise.resolve(); // um lote de fotos por vez (um contexto WebGL a mais, nunca vários)
  private readonly dados: Dados;

  constructor(dados: Dados) { this.dados = dados; }

  private glb(bey: string): Promise<THREE.Object3D | null> {
    let p = this.glbs.get(bey);
    if (!p) {
      p = this.carregador.loadAsync(`/modelos/${bey}.glb`).then((g) => g.scene as THREE.Object3D).catch(() => null);
      this.glbs.set(bey, p);
    }
    return p;
  }

  private glbDaPeca(encaixe: Encaixe, id: string): Promise<THREE.Object3D | null> { // claude---(oficina-visual)
    const arquivo = `pecas/${PREFIXO[encaixe]}${id}`;
    let p = this.glbs.get(arquivo);
    if (!p) {
      p = this.carregador.loadAsync(`/modelos/${arquivo}.glb`).then((g) => g.scene as THREE.Object3D).catch(() => null);
      this.glbs.set(arquivo, p);
    }
    return p;
  }

  /** O nó do glb da própria peça (cópia, na origem: sem `doador`) ou, sem ele, o do doador (`noDoDoador`: com a translação da pilha DELE). */
  async noDaPeca(encaixe: Encaixe, id: string): Promise<{ no: THREE.Object3D; doador?: string } | null> { // claude---(oficina-visual)
    const proprio = (await this.glbDaPeca(encaixe, id))?.children.find((c) => c.name.startsWith(PREFIXO[encaixe]));
    return proprio ? { no: proprio.clone(true) } : this.noDoDoador(encaixe, id);
  }

  /** Os beys de fábrica que usam a peça, o nativo primeiro e os outros em ordem de id (só entram se o nativo não tiver glb). */
  private doadores(encaixe: Encaixe, id: string): string[] { // claude---(oficina-visual)
    const usuarios = [...this.dados.beys.values()].filter((b) => b.pecas[encaixe] === id && !b.id.startsWith('combo-')).map((b) => b.id).sort();
    const nativo = beyNativo(encaixe, id, usuarios);
    return nativo === undefined ? [] : [nativo, ...usuarios.filter((u) => u !== nativo)];
  }

  /** Fallback: o nó da peça no glb do bey nativo dela (ou, sem glb, de outro bey de fábrica que a usa), cópia com a translação da pilha DELE; ou null. */
  async noDoDoador(encaixe: Encaixe, id: string): Promise<{ no: THREE.Object3D; doador: string } | null> {
    for (const doador of this.doadores(encaixe, id)) {
      const no = (await this.glb(doador))?.children.find((c) => c.name.startsWith(PREFIXO[encaixe]));
      if (no) return { no: no.clone(true), doador };
    }
    return null;
  }

  /** A peça (cópia: geometria e material divididos), centrada no eixo, fundo em y = 0; null se nem ela nem um bey de fábrica dela tem glb. */
  async peca(encaixe: Encaixe, id: string): Promise<THREE.Object3D | null> {
    const achado = await this.noDaPeca(encaixe, id); // claude---(oficina-visual)
    if (!achado) return null;
    const copia = achado.no;
    copia.position.set(0, 0, 0);
    const caixa = new THREE.Box3().setFromObject(copia), centro = caixa.getCenter(new THREE.Vector3());
    copia.position.set(-centro.x, -caixa.min.y, -centro.z);
    const g = new THREE.Group();
    g.add(copia);
    return g;
  }

  /** As fotos das peças (dataURL, 160 px, vista 3/4 de cima), uma vez cada; `aoFoto(id, null)` = sem malha.
   * `vigente`: falso = a tela já trocou de encaixe, o lote para (o próximo não espera as fotos que ninguém vê). */
  fotografar(encaixe: Encaixe, ids: readonly string[], aoFoto: (id: string, url: string | null) => void, vigente: () => boolean = () => true): Promise<void> {
    this.fila = this.fila.then(() => this.lote(encaixe, ids, aoFoto, vigente)).catch((e: unknown) => console.warn('fotos da oficina:', e));
    return this.fila;
  }

  private async lote(encaixe: Encaixe, ids: readonly string[], aoFoto: (id: string, url: string | null) => void, vigente: () => boolean): Promise<void> {
    const faltam = ids.filter((id) => { const k = `${encaixe}:${id}`; if (this.fotos.has(k)) aoFoto(id, this.fotos.get(k)!); return !this.fotos.has(k); });
    if (faltam.length === 0) return;
    const lado = 160, r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    try {
      r.setPixelRatio(1); r.setSize(lado, lado, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.setClearColor(0x000000, 0);
      const cena = new THREE.Scene();
      cena.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
      cena.add(new THREE.HemisphereLight(0xffffff, 0x334455, 0.9));
      const camera = new THREE.PerspectiveCamera(30, 1, 0.001, 5);
      for (const id of faltam) {
        if (!vigente()) break;
        const obj = await this.peca(encaixe, id);
        let url: string | null = null;
        if (obj) {
          cena.add(obj);
          const esfera = new THREE.Box3().setFromObject(obj).getBoundingSphere(new THREE.Sphere());
          const dist = (esfera.radius / Math.sin((15 * Math.PI) / 180)) * 0.9, el = (40 * Math.PI) / 180;
          camera.position.set(esfera.center.x, esfera.center.y + dist * Math.sin(el), esfera.center.z + dist * Math.cos(el));
          camera.lookAt(esfera.center);
          r.render(cena, camera);
          url = r.domElement.toDataURL('image/png');
          cena.remove(obj);
        }
        this.fotos.set(`${encaixe}:${id}`, url);
        aoFoto(id, url);
      }
    } finally {
      r.dispose();
      r.forceContextLoss();
    }
  }
}
