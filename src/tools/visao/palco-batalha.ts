// claude---(main-enxuto)
// O palco da tela de batalha: renderer, cena, luzes, câmera e controles de órbita. Saiu do main.ts (teto de 200 linhas).

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export interface PalcoBatalha {
  readonly renderer: THREE.WebGLRenderer;
  readonly cena: THREE.Scene;
  /** o look do VFX mexe na intensidade das duas luzes */
  readonly hemi: THREE.HemisphereLight;
  readonly sol: THREE.DirectionalLight;
  readonly camera: THREE.PerspectiveCamera;
  readonly controles: OrbitControls;
}

export function montarPalco(): PalcoBatalha {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);
  const cena = new THREE.Scene();
  cena.background = new THREE.Color(0x15171c);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x334455, 1.2);
  cena.add(hemi);
  const sol = new THREE.DirectionalLight(0xffffff, 1.5);
  sol.position.set(0.3, 1, 0.2);
  cena.add(sol);
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.005, 10);
  const controles = new OrbitControls(camera, renderer.domElement);
  controles.target.set(0, 0.02, 0);
  return { renderer, cena, hemi, sol, camera, controles };
}
