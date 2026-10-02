// claude---(ferramenta-visao)
// Visão de depuração: um bey no BB-10, com rastro da ponta, contato e HUD.
// Teclas: Espaço pausa · R relança · 1–4 troca o bey · L câmera lenta (×0,1).

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { carregarDadosNavegador } from '../../content/dados-navegador.ts';
import { compilarBey } from '../../content/compilar-bey.ts';
import { compilarEstadio } from '../../content/compilar-estadio.ts';
import { resolver } from '../../content/carregar.ts';
import { criarChaoGrade } from '../../sim/chao-grade.ts';
import { giro } from '../../sim/corpo.ts';
import { criarMundo, enfileirar, passo, inclinacao, fundoDaPonta, DT } from '../../sim/mundo.ts';
import type { Mundo } from '../../sim/mundo.ts';
import { malhaEstadio, grupoBey, Rastro } from './cena.ts';

const dados = carregarDadosNavegador();
const hud = document.getElementById('hud') as HTMLDivElement;
if (dados.erros.length > 0) console.warn('dados com erro:\n' + dados.erros.join('\n'));
const grade = compilarEstadio('bb10', dados);
const chao = criarChaoGrade(grade);
const ids = [...dados.beys.keys()].sort();
const omegaLancador = dados.fisica ? resolver(dados.fisica.lancadorRpm, 'fisica.lancadorRpm', dados.tuning) : 500;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
const cena = new THREE.Scene();
cena.background = new THREE.Color(0x15171c);
cena.add(new THREE.HemisphereLight(0xffffff, 0x334455, 1.2));
const sol = new THREE.DirectionalLight(0xffffff, 1.5);
sol.position.set(0.3, 1, 0.2);
cena.add(sol);
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.005, 10);
camera.position.set(0, 0.42, 0.42);
const controles = new OrbitControls(camera, renderer.domElement);
controles.target.set(0, 0.02, 0);
cena.add(malhaEstadio(grade));
const rastro = new Rastro();
cena.add(rastro.linha);
const marcador = new THREE.Mesh(new THREE.SphereGeometry(0.0015), new THREE.MeshBasicMaterial({ color: 0x33ff88 }));
cena.add(marcador);

let indice = 0;
let mundo: Mundo;
let bey: THREE.Group | null = null;
let pausado = false;
let lento = false;
let parado = '';

function lancar(): void {
  const spec = compilarBey(ids[indice] as string, dados);
  mundo = criarMundo({ chao, beys: [spec], semente: 1 });
  enfileirar(mundo, {
    tick: 0, tipo: 'lancar', corpo: 0,
    params: { x: 0.12, z: 0, inclinacao: (10 * Math.PI) / 180, direcao: Math.PI / 2, velocidade: 0.5, omega: omegaLancador, alturaQueda: 0.01 },
  });
  if (bey) cena.remove(bey);
  bey = grupoBey(spec, spec.sentido === 1 ? 0x5a8dee : 0xe0504a);
  cena.add(bey);
  rastro.limpar();
  parado = '';
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') pausado = !pausado;
  else if (e.code === 'KeyR') lancar();
  else if (e.code === 'KeyL') lento = !lento;
  else if (/^Digit[1-9]$/.test(e.code) && Number(e.code.slice(5)) <= ids.length) {
    indice = Number(e.code.slice(5)) - 1;
    lancar();
  }
});
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let acumulado = 0;
let anterior = performance.now();
function quadro(agora: number): void {
  const real = Math.min(0.05, (agora - anterior) / 1000);
  anterior = agora;
  if (!pausado) acumulado += real * (lento ? 0.1 : 1);
  const c = mundo.corpos[0]!;
  for (let i = 0; acumulado >= DT && i < 400; i++) {
    acumulado -= DT;
    for (const f of passo(mundo)) if (f.tipo === 'parou') parado = `parou (${f.motivo})`;
    if (i % 8 === 0) {
      const p = fundoDaPonta(c);
      rastro.adicionar(p.x, p.y, p.z);
    }
  }
  if (bey) {
    bey.position.set(c.p.x, c.p.y, c.p.z);
    bey.quaternion.set(c.q.x, c.q.y, c.q.z, c.q.w);
  }
  marcador.visible = c.contato !== null;
  if (c.contato) marcador.position.set(c.contato.ponto.x, c.contato.ponto.y, c.contato.ponto.z);
  const rpm = (Math.abs(giro(c)) * 60) / (2 * Math.PI);
  hud.textContent =
    `${c.spec.nome}  [${indice + 1}/${ids.length}]\n` +
    `t ${(mundo.tick * DT).toFixed(2)} s · tick ${mundo.tick}${pausado ? ' · PAUSA' : ''}${lento ? ' · ×0,1' : ''}\n` +
    `${rpm.toFixed(0)} rpm · inclinação ${((inclinacao(c) * 180) / Math.PI).toFixed(1)}°\n` +
    `N ${c.contato ? c.contato.N.toFixed(3) : '—'} N  ${parado}\n` +
    `Espaço pausa · R relança · 1–${ids.length} bey · L lento`;
  controles.update();
  renderer.render(cena, camera);
  requestAnimationFrame(quadro);
}

lancar();
requestAnimationFrame(quadro);
