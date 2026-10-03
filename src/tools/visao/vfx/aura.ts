// claude---(vfx-gemini)
// Malha individual da aura de giro de um bey.

import * as THREE from 'three';
import { rgb } from './looks.ts';
import { auraModelo } from './aura-modelo.ts';

const shaderAura = {
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    uniform float uOpacity;
    uniform float uTime;
    uniform float uSentido;
    varying vec2 vUv;

    void main() {
      vec2 c = vUv * 2.0 - 1.0;
      float r = length(c);

      if (r > 1.0 || r < 0.2) discard;

      float a = atan(c.y, c.x);
      float radial = 1.0 - smoothstep(0.2, 1.0, r);

      float t = uTime * 15.0 * uSentido;
      float riscos = (sin(a * 10.0 + t) + sin(a * 25.0 + t * 1.5)) * 0.5;
      riscos = smoothstep(0.0, 0.8, riscos);

      float alpha = radial * (0.4 + 0.6 * riscos) * uOpacity;
      gl_FragColor = vec4(uColor * 1.5, alpha);
    }
  `
};

export class Aura {
  readonly malha: THREE.Mesh;
  private readonly mat: THREE.ShaderMaterial;
  private readonly aninhador: THREE.Group;
  private readonly uColor: { value: THREE.Color };
  private readonly uOpacity = { value: 0 };
  private readonly uTime = { value: 0 };
  private readonly uSentido = { value: 1 };
  sentido = 1;

  constructor(corHex: number) {
    const geom = new THREE.PlaneGeometry(2, 2);

    // claude---(vfx-gemini) TODO(cor-tipo): Futuramente trocar 'corHex' pela cor do tipo do bey (ataque, defesa, stamina)
    const corArray = rgb(corHex);
    this.uColor = { value: new THREE.Color(corArray[0]!, corArray[1]!, corArray[2]!) };

    this.mat = new THREE.ShaderMaterial({
      vertexShader: shaderAura.vertexShader,
      fragmentShader: shaderAura.fragmentShader,
      uniforms: {
        uColor: this.uColor,
        uOpacity: this.uOpacity,
        uTime: this.uTime,
        uSentido: this.uSentido
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false
    });

    this.malha = new THREE.Mesh(geom, this.mat);
    this.malha.rotation.x = -Math.PI / 2;
    this.malha.renderOrder = 10;

    this.aninhador = new THREE.Group();
    this.aninhador.add(this.malha);
  }

  get raiz(): THREE.Group { return this.aninhador; }

  atualizar(dtReal: number, giroNormal: number, lookAura: number): void {
    const { opacidade, escala } = auraModelo(giroNormal, lookAura);

    this.uOpacity.value = opacidade;
    this.uTime.value += dtReal;
    this.uSentido.value = this.sentido;

    this.malha.visible = opacidade > 0;
    if (this.malha.visible) {
      const s = 0.05 * escala;
      this.malha.scale.set(s, s, s);
    }
  }

  private readonly eixo = new THREE.Vector3();
  private static readonly CIMA = new THREE.Vector3(0, 1, 0);

  seguir(p: THREE.Vector3, q: THREE.Quaternion): void {
    this.aninhador.position.copy(p);
    this.eixo.copy(Aura.CIMA).applyQuaternion(q);
    this.aninhador.quaternion.setFromUnitVectors(Aura.CIMA, this.eixo);
  }
}
