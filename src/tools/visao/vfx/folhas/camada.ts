// claude---(vfx-bonitos)
// O lado do three das folhas animadas: uma malha instanciada por folha (um quadrado por golpe vivo), com o shader que
// escolhe o quadro da grade, gira o desenho para a direção do golpe na tela e tinge pela cor do bey. Por cima de tudo
// (sem teste de profundidade), como o estalo das direções. As 3 texturas 2048² só baixam na 1ª vez que GM ou EN entram
// (nada no boot nem no aquecimento do D) e sobem para a GPU num quadro de alfa zero logo depois; nada é alocado por quadro.

import * as THREE from 'three';
import { FOLHAS, NOMES_FOLHA, caminhoFolha, quadroDe } from './catalogo.ts';
import type { NomeFolha } from './catalogo.ts';
import { CAMPOS_F, F, PoolFolhas, poolFolhas } from './pool.ts';

const VERTICE = /* glsl */ `
attribute vec3 aPos; attribute vec3 aDir; attribute vec4 aCor; attribute vec4 aQuadro;
uniform float uGrade; uniform float uAlvo; uniform vec2 uGolpe;
varying vec2 vUv; varying vec4 vCor; varying float vTinta;
void main() {
  vec2 q = position.xy;
  vec4 mv = viewMatrix * vec4(aPos, 1.0);
  vec2 dv = (viewMatrix * vec4(aDir, 0.0)).xy;
  float c = cos(aQuadro.w), s = sin(aQuadro.w);
  if (length(uGolpe) > 0.5 && length(dv) > 1e-5) { vec2 b = normalize(dv); c = dot(uGolpe, b); s = uGolpe.x * b.y - uGolpe.y * b.x; }
  vec2 r = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
  mv.xy += r * aQuadro.y * 0.5 / uAlvo;
  gl_Position = projectionMatrix * mv;
  float k = aQuadro.x, col = mod(k, uGrade), lin = floor(k / uGrade);
  vec2 uv0 = q * 0.5 + 0.5;
  vUv = vec2((col + uv0.x) / uGrade, 1.0 - (lin + 1.0 - uv0.y) / uGrade);
  vCor = aCor; vTinta = aQuadro.z;
}`;
const FRAGMENTO = /* glsl */ `
uniform sampler2D uMapa;
varying vec2 vUv; varying vec4 vCor; varying float vTinta;
void main() {
  vec4 t = texture2D(uMapa, vUv);
  float a = t.a * vCor.a;
  if (a < 0.004) discard;
  float lum = dot(t.rgb, vec3(0.3, 0.55, 0.15));
  // sem tinta, a cor multiplica (acima de 1 acende o bloom); com tinta, o desenho vira a cor do bey pela luminância
  vec3 cor = mix(t.rgb * vCor.rgb, vCor.rgb * (0.35 + 1.5 * lum), vTinta);
  gl_FragColor = vec4(cor, a);
  #include <colorspace_fragment>
}`;

type Atributos = Record<'aPos' | 'aDir' | 'aCor' | 'aQuadro', THREE.InstancedBufferAttribute>;
/** baixa uma textura (o padrão usa o TextureLoader; o teste conta as chamadas) */
export type CarregarFolha = (url: string) => Promise<THREE.Texture>;
// ImageBitmap: o PNG 2048² decodifica fora da thread principal (com Image, o Chrome decodificava no texImage2D: 109 a 266 ms
// de trava na luta, medido). Já vem virado (imageOrientation), então flipY fica falso e o UV é o mesmo de antes.
const carregarPadrao: CarregarFolha = async (url) => {
  const l = new THREE.ImageBitmapLoader(); l.setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' });
  const t = new THREE.Texture(await l.loadAsync(url)); t.flipY = false; t.needsUpdate = true;
  return t;
};

interface Malha { readonly malha: THREE.Mesh; readonly geo: THREE.InstancedBufferGeometry; readonly at: Atributos }

export class CamadaFolhas {
  readonly raiz = new THREE.Group();
  private readonly malhas: Record<NomeFolha, Malha>;
  private readonly pool: PoolFolhas;
  private ativa = false;
  private ultimoMs = 0;
  private readonly carregar: CarregarFolha;
  /** já pediu as texturas (1ª ativação) */
  private pediu = false;
  /** texturas que chegaram e ainda não subiram: uma por quadro, num desenho de alfa zero (fora de um golpe) */
  private readonly chegaram: [NomeFolha, THREE.Texture][] = [];

  constructor(cena: THREE.Scene, pool: PoolFolhas = poolFolhas, carregar: CarregarFolha = carregarPadrao) {
    this.pool = pool; this.carregar = carregar;
    this.malhas = Object.fromEntries(NOMES_FOLHA.map((n) => [n, this.criar(n)])) as Record<NomeFolha, Malha>;
    this.raiz.visible = false;
    cena.add(this.raiz);
  }

  private criar(nome: NomeFolha): Malha {
    const f = FOLHAS[nome], n = this.pool.lotes[nome].capacidade, geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    const novo = (k: number): THREE.InstancedBufferAttribute => {
      const x = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); x.setUsage(THREE.DynamicDrawUsage); return x;
    };
    const at = { aPos: novo(3), aDir: novo(3), aCor: novo(4), aQuadro: novo(4) };
    for (const [k, v] of Object.entries(at)) geo.setAttribute(k, v);
    geo.instanceCount = 0;
    const mapa = new THREE.Texture(); // vazia até a 1ª ativação (o programa é o mesmo: o aquecimento compila sem baixar nada)
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERTICE, fragmentShader: FRAGMENTO, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
      uniforms: { uMapa: { value: mapa }, uGrade: { value: f.grade }, uAlvo: { value: f.alvo }, uGolpe: { value: new THREE.Vector2(f.golpe[0], f.golpe[1]) } },
    });
    const malha = new THREE.Mesh(geo, mat);
    malha.frustumCulled = false; malha.renderOrder = 31; malha.name = `folha-${nome}`;
    this.raiz.add(malha);
    return { malha, geo, at };
  }

  /** Liga ou desliga; desligada, o pool fica vazio (nada sobra para o próximo look). A 1ª ligada baixa as texturas. */
  ativar(sim: boolean): void {
    if (this.ativa && !sim) this.limpar();
    if (sim && !this.pediu) { this.pediu = true; void this.baixar().catch((e: unknown) => console.warn('folhas: texturas não carregaram', e)); }
    this.ativa = sim; this.raiz.visible = sim;
  }

  /** Quantas texturas já foram pedidas (o teste confere que o boot e o D não pedem nenhuma). */
  get pedidas(): number { return this.pediu ? NOMES_FOLHA.length : 0; }

  private async baixar(): Promise<void> {
    const texs = await Promise.all(NOMES_FOLHA.map((n) => this.carregar(caminhoFolha(FOLHAS[n]))));
    NOMES_FOLHA.forEach((n, i) => { const t = texs[i]!; t.colorSpace = THREE.SRGBColorSpace; this.chegaram.push([n, t]); });
  }

  limpar(): void { this.pool.limpar(); for (const n of NOMES_FOLHA) this.malhas[n].geo.instanceCount = 0; }

  /** Copia as vivas para a GPU. Anda só quando o relógio visual anda (dt > 0: o hitstop e a pausa congelam o golpe no
   *  quadro), mas no passo do tempo REAL: depois do hitstop o relógio visual corre para alcançar o sim, e a animação
   *  quadro a quadro correria junto (o golpe sumiria em 1/3 do tempo). */
  quadro(dt: number, agoraMs = performance.now()): void {
    const real = Math.min(0.05, Math.max(0, (agoraMs - this.ultimoMs) / 1000));
    this.ultimoMs = agoraMs;
    if (!this.ativa) return;
    if (dt > 0) this.pool.atualizar(real);
    for (const nome of NOMES_FOLHA) this.escrever(nome);
    const c = this.chegaram.shift(); // uma textura por quadro: os três uploads de 2048² não caem no mesmo quadro
    if (c) { ((this.malhas[c[0]].malha.material as THREE.ShaderMaterial).uniforms.uMapa!).value = c[1]; this.semGolpe(c[0]); }
  }

  private escrever(nome: NomeFolha): void {
    const lote = this.pool.lotes[nome], d = lote.d, n = lote.n, m = this.malhas[nome], f = FOLHAS[nome];
    m.geo.instanceCount = n; m.malha.visible = n > 0;
    if (n === 0) return;
    const pos = m.at.aPos.array as Float32Array, dir = m.at.aDir.array as Float32Array;
    const cor = m.at.aCor.array as Float32Array, qd = m.at.aQuadro.array as Float32Array;
    for (let i = 0; i < n; i++) {
      const o = i * CAMPOS_F, t = (d[o + F.idade] as number) / (d[o + F.vida] as number);
      pos[i * 3] = d[o + F.x] as number; pos[i * 3 + 1] = d[o + F.y] as number; pos[i * 3 + 2] = d[o + F.z] as number;
      dir[i * 3] = d[o + F.dx] as number; dir[i * 3 + 1] = d[o + F.dy] as number; dir[i * 3 + 2] = d[o + F.dz] as number;
      cor[i * 4] = d[o + F.r] as number; cor[i * 4 + 1] = d[o + F.g] as number; cor[i * 4 + 2] = d[o + F.b] as number;
      cor[i * 4 + 3] = (d[o + F.a] as number) * (t < 0.85 ? 1 : (1 - t) / 0.15);
      qd[i * 4] = quadroDe(f, t); qd[i * 4 + 1] = d[o + F.tam] as number; qd[i * 4 + 2] = d[o + F.tinta] as number; qd[i * 4 + 3] = d[o + F.giro] as number;
    }
    for (const v of Object.values(m.at)) { v.clearUpdateRanges(); v.addUpdateRange(0, n * v.itemSize); v.needsUpdate = true; }
  }

  /** A textura nova sobe no próximo desenho: uma instância de alfa zero (o shader descarta) quando a folha está vazia. */
  private semGolpe(nome: NomeFolha): void {
    const m = this.malhas[nome];
    if (m.geo.instanceCount > 0) return;
    const cor = m.at.aCor; (cor.array as Float32Array)[3] = 0; cor.clearUpdateRanges(); cor.addUpdateRange(0, 4); cor.needsUpdate = true;
    m.geo.instanceCount = 1; m.malha.visible = true;
  }

  /** Para o aquecimento (aquecer.ts): uma instância de cada folha, com alfa zero, só para compilar o programa (a textura
   *  ainda é a vazia: nada baixa nem sobe no boot). O grupo também acende: sem ele as malhas não desenham. */
  preparar(): THREE.Mesh[] {
    this.raiz.visible = true;
    for (const n of NOMES_FOLHA) { const m = this.malhas[n]; m.geo.instanceCount = 1; m.malha.visible = true; }
    return NOMES_FOLHA.map((n) => this.malhas[n].malha);
  }
}
