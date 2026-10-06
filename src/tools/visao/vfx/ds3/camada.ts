// claude---(leva-efeitos-sons)
// O lado do three dos efeitos do 3DS: uma malha por textura de cada vaga do pool (poolDs3), com o shader que faz à mão as duas
// animações que o script de conversão não lê (rolagem de UV e fade). Só existe depois da 1ª vez que a opção liga: modelos e
// texturas são baixados então. Nada é alocado por quadro.

import * as THREE from 'three';
import type { PoseBey } from '../direcoes/motor.ts';
import { EFEITOS, NOMES_EFEITO, crescimento, envelope, escalaDe } from './catalogo.ts';
import type { NomeEfeito } from './catalogo.ts';
import { lerMtl, lerObj } from './obj.ts';
import { PoolDs3, poolDs3 } from './pool.ts';
import { caminho3ds, carregarTextura3ds } from './texturas.ts';

const VERTICE = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAGMENTO = /* glsl */ `
uniform sampler2D uMap; uniform vec2 uOff; uniform vec3 uCor; uniform float uAlfa;
varying vec2 vUv;
void main() {
  vec4 t = texture2D(uMap, vUv + uOff);
  float a = t.a * uAlfa;
  if (a < 0.003) discard;
  gl_FragColor = vec4(t.rgb * uCor, a);
  #include <colorspace_fragment>
}`;

interface Peca { readonly malha: THREE.Mesh; readonly uOff: THREE.Vector2; readonly uCor: THREE.Vector3; readonly uAlfa: { value: number } }

async function baixar(arquivo: string): Promise<string> { return (await fetch(caminho3ds(`modelos/${arquivo}`))).text(); }

export class CamadaDs3 {
  readonly raiz = new THREE.Group();
  /** as peças de cada vaga do pool */
  private readonly pecas: Peca[][];
  private readonly pool: PoolDs3;
  private pronta = false;
  private iniciou = false;

  constructor(cena: THREE.Scene, pool: PoolDs3 = poolDs3) {
    this.pool = pool;
    this.pecas = Array.from({ length: pool.n }, () => []);
    this.raiz.visible = false;
    cena.add(this.raiz);
  }

  /** Liga ou desliga; na 1ª vez baixa os modelos e as texturas. Desligada, o pool fica vazio. */
  ativar(sim: boolean): void {
    this.raiz.visible = sim;
    if (sim && !this.iniciou) { this.iniciou = true; void this.montar().catch((e: unknown) => console.warn('3DS: efeitos não carregaram', e)); }
    if (!sim && this.pool.vivos() > 0) this.limpar();
  }

  limpar(): void { this.pool.limpar(); for (const ps of this.pecas) for (const p of ps) p.malha.visible = false; }

  private async montar(): Promise<void> {
    const modelos = new Map<NomeEfeito, { textura: THREE.Texture; geo: THREE.BufferGeometry }[]>();
    for (const nome of NOMES_EFEITO) {
      const def = EFEITOS[nome], esc = escalaDe(def);
      const blocos = lerObj(await baixar(`${nome}.obj`), lerMtl(await baixar(`${nome}.mtl`)));
      const lista = [];
      for (const b of blocos) {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
        geo.setIndex(b.idx);
        geo.translate(-def.centro[0], -def.centro[1], -def.centro[2]);
        geo.scale(esc, esc, esc);
        lista.push({ textura: await carregarTextura3ds(b.textura), geo });
      }
      modelos.set(nome, lista);
    }
    this.pool.nome.forEach((nome, i) => {
      for (const { textura, geo } of modelos.get(nome) ?? []) {
        const uOff = new THREE.Vector2(), uCor = new THREE.Vector3(1, 1, 1), uAlfa = { value: 0 };
        const mat = new THREE.ShaderMaterial({
          vertexShader: VERTICE, fragmentShader: FRAGMENTO, uniforms: { uMap: { value: textura }, uOff: { value: uOff }, uCor: { value: uCor }, uAlfa },
          transparent: true, depthWrite: false, side: THREE.DoubleSide,
        });
        const malha = new THREE.Mesh(geo, mat);
        malha.frustumCulled = false; malha.renderOrder = 25; malha.visible = false;
        this.raiz.add(malha);
        this.pecas[i]!.push({ malha, uOff, uCor, uAlfa });
      }
    });
    this.pronta = true;
  }

  /** Um quadro do render: avança o pool e põe cada vaga viva na tela (aura presa à pose do bey, prato virado para a câmera). */
  quadro(dt: number, camera: THREE.Camera, poses: readonly PoseBey[]): void {
    const p = this.pool;
    p.atualizar(dt);
    if (!this.pronta) return;
    for (let i = 0; i < p.n; i++) {
      const ps = this.pecas[i]!, vivo = p.vivo[i] === 1;
      const def = EFEITOS[p.nome[i] as NomeEfeito], idade = p.idade[i] as number;
      const alfa = vivo ? envelope(def, idade) : 0;
      const pose = vivo && (p.segue[i] as number) >= 0 ? poses[p.segue[i] as number] : undefined;
      const esc = (p.mult[i] as number) * crescimento(def, idade), sobe = def.sobe * escalaDe(def);
      for (const x of ps) {
        x.malha.visible = alfa > 0.002 && (pose === undefined || pose.ativo);
        if (!x.malha.visible) continue;
        x.malha.position.set(pose ? pose.px : (p.x[i] as number), (pose ? pose.py + 0.002 : (p.y[i] as number)) + sobe, pose ? pose.pz : (p.z[i] as number));
        x.malha.scale.setScalar(esc);
        if (def.orientacao === 'camera') x.malha.quaternion.copy(camera.quaternion); else x.malha.rotation.set(0, p.yaw[i] as number, 0);
        x.uOff.set(def.rola[0] * idade, def.rola[1] * idade);
        const t = def.tinta;
        x.uCor.set(1 - t + t * (p.cor[i * 3] as number), 1 - t + t * (p.cor[i * 3 + 1] as number), 1 - t + t * (p.cor[i * 3 + 2] as number));
        x.uAlfa.value = alfa;
      }
    }
  }

  /** Para o aquecimento (aquecer.ts): uma peça de cada efeito com alfa zero, só se a opção já carregou os modelos. */
  preparar(): THREE.Mesh[] {
    if (!this.pronta || !this.raiz.visible) return [];
    const lista: THREE.Mesh[] = [];
    for (const ps of this.pecas) for (const x of ps) { x.uAlfa.value = 0; x.malha.visible = true; lista.push(x.malha); break; }
    return lista;
  }
}
