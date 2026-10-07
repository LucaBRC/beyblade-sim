// claude---(vfx-bonitos)
// O passe da onda de choque de tela (three/addons ShaderPass, sem dependência nova): um anel de distorção que abre a
// partir do ponto do golpe, com aberração cromática na frente da onda. Só existe com um look marcado (onda.ts);
// sem onda viva fica desligado (o composer pula o passe: custo zero).

import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import type { PulsoTela } from './pulso.ts';

const ONDA = {
  uniforms: {
    tDiffuse: { value: null }, uCentro: { value: new THREE.Vector2(0.5, 0.5) }, uRaio: { value: 0 }, uForca: { value: 0 },
    uLarg: { value: 0.07 }, uAspecto: { value: 1 },
  },
  vertexShader: /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
uniform sampler2D tDiffuse; uniform vec2 uCentro; uniform float uRaio; uniform float uForca; uniform float uLarg; uniform float uAspecto;
varying vec2 vUv;
void main() {
  vec2 d = vUv - uCentro; d.x *= uAspecto;
  float r = length(d);
  float x = (r - uRaio) / uLarg;
  // perfil da frente: empurra para fora na frente, puxa atrás (uma ondulação só), zero longe do anel
  float perfil = -x * exp(-x * x * 2.5);
  vec2 dir = r > 1e-5 ? d / r : vec2(0.0);
  dir.x /= uAspecto;
  vec2 desl = dir * perfil * uForca * 0.028;
  float ab = abs(perfil) * uForca * 0.006;
  vec4 c = texture2D(tDiffuse, vUv - desl);
  c.r = texture2D(tDiffuse, vUv - desl - dir * ab).r;
  c.b = texture2D(tDiffuse, vUv - desl + dir * ab).b;
  // um fio de luz na crista
  c.rgb += vec3(1.0, 0.92, 0.75) * exp(-x * x * 6.0) * uForca * 0.12;
  gl_FragColor = c;
}`,
};

export class PasseOnda {
  readonly passe: ShaderPass;
  private readonly p = new THREE.Vector3();
  constructor() { this.passe = new ShaderPass(ONDA); this.passe.enabled = false; }

  /** Lê o pulso: projeta o ponto do golpe e liga o passe só com a onda viva. */
  quadro(pulso: PulsoTela, camera: THREE.Camera, aspecto: number): void {
    const f = pulso.restante();
    this.passe.enabled = f > 0;
    if (f <= 0) return;
    const u = this.passe.uniforms as Record<string, { value: unknown }>;
    this.p.set(pulso.x, pulso.y, pulso.z).project(camera);
    (u.uCentro!.value as THREE.Vector2).set(this.p.x * 0.5 + 0.5, this.p.y * 0.5 + 0.5);
    const t = pulso.fase(), abre = 1 - (1 - t) * (1 - t);
    u.uRaio!.value = pulso.raio() * abre;
    u.uForca!.value = f;
    u.uLarg!.value = 0.04 + 0.05 * t;
    u.uAspecto!.value = aspecto;
  }

  dispose(): void { this.passe.dispose(); }
}
