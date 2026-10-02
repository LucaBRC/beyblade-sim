// claude---(ver-modelos)
// Vitrine dos 4 beys: carrega public/modelos/*.glb (npm run pipeline:modelos) lado a lado, com órbita do mouse.
// Só para ver a arte; não usa o sim. Espaço: liga/desliga o giro. 1–4: foca um bey. 0: todos.

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const BEYS = ['storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 'rock-leone-145wb', 'flame-libra-t125es'];
const ESPACO = 0.065; // m entre os centros (a roda tem ~5 cm)
const RPM_VITRINE = 30; // giro lento, só para mostrar as faces
const SENTIDO = [-1, 1, -1, -1]; // visto de cima: direita = horário (-y); a L-Drago gira para a esquerda

const hud = document.getElementById('hud') as HTMLDivElement;
const render = new THREE.WebGLRenderer({ antialias: true });
render.setPixelRatio(window.devicePixelRatio);
render.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(render.domElement);

const cena = new THREE.Scene();
cena.background = new THREE.Color(0xd9dadd);
cena.environment = new THREE.PMREMGenerator(render).fromScene(new RoomEnvironment(), 0.04).texture; // reflexo no zinco
const sol = new THREE.DirectionalLight(0xffffff, 1.5);
sol.position.set(-0.3, 0.5, 0.3);
cena.add(sol);
const chao = new THREE.Mesh(new THREE.CircleGeometry(0.5, 64), new THREE.MeshStandardMaterial({ color: 0xc8c9cc }));
chao.rotation.x = -Math.PI / 2;
cena.add(chao);

const camera = new THREE.PerspectiveCamera(30, 1, 0.005, 5);
const orbita = new OrbitControls(camera, render.domElement);
const beys: THREE.Object3D[] = [];
let girando = true;
let deLado = new URLSearchParams(location.search).has('lado'); // L: câmera rente ao chão, de lado

let focoAtual: number | null = null;
function focar(i: number | null): void {
  const alvo = i === null ? new THREE.Vector3(0, 0.015, 0) : beys[i]!.position.clone().setY(0.015);
  const dist = i === null ? 0.32 : 0.11;
  orbita.target.copy(alvo);
  camera.position.copy(alvo).add(new THREE.Vector3(0, deLado ? dist * 0.05 : dist * 0.6, dist));
  focoAtual = i;
}

function redimensionar(): void {
  render.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
}

const carregador = new GLTFLoader();
const faltando: string[] = [];
await Promise.all(BEYS.map(async (nome, i) => {
  try {
    const glb = await carregador.loadAsync(`/modelos/${nome}.glb`);
    glb.scene.position.x = (i - (BEYS.length - 1) / 2) * ESPACO;
    cena.add(glb.scene);
    beys[i] = glb.scene;
  } catch {
    faltando.push(nome);
  }
}));
const prontos = beys.filter(Boolean).length;
hud.textContent = [
  `${prontos} de ${BEYS.length} modelos` + (faltando.length ? ` · faltando: ${faltando.join(', ')} (npm run pipeline:modelos)` : ''),
  'mouse: girar (esq.), mover (dir.), zoom (roda)',
  'espaço: giro liga/desliga · 1–4: foca um bey · 0: todos · L: de lado',
  BEYS.map((b, i) => `${i + 1}. ${b}`).join('\n'),
].join('\n');

window.addEventListener('resize', redimensionar);
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') girando = !girando;
  if (e.key === 'l' || e.key === 'L') { deLado = !deLado; focar(focoAtual); }
  const n = Number(e.key);
  if (e.key >= '0' && e.key <= '4') focar(n === 0 || !beys[n - 1] ? null : n - 1);
});
redimensionar();
focar(null);

const relogio = new THREE.Clock();
render.setAnimationLoop(() => {
  const dt = relogio.getDelta();
  if (girando) beys.forEach((b, i) => { if (b) b.rotation.y += SENTIDO[i]! * (RPM_VITRINE / 60) * 2 * Math.PI * dt; });
  orbita.update();
  render.render(cena, camera);
});
