// claude---(visao-batalha)
// Visão de batalha: dois beys no BB-10, com rastro, contato da ponta, choques e HUD do placar.
// Teclas: Espaço pausa · R relança (semente nova) · Shift+R repete a semente · 1–4 bey vermelho ·
// Shift+1–4 bey azul · L câmera lenta (×0,1).

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { carregarDadosNavegador } from '../../content/dados-navegador.ts';
import { compilarEstadio } from '../../content/compilar-estadio.ts';
import { fundoDaPonta, DT } from '../../sim/mundo.ts';
import { avancar, criarContexto, novaRodada } from './batalha.ts';
import type { Rodada } from './batalha.ts';
import { Choques } from './choques.ts';
import { malhaEstadio, Rastro } from './cena.ts';
import { grupoBey } from './contorno-malha.ts';
import { textoHud } from './hud.ts';

const CORES = [0xe0504a, 0x5a8dee] as const;

const dados = carregarDadosNavegador();
const hud = document.getElementById('hud') as HTMLDivElement;
if (dados.erros.length > 0) console.warn('dados com erro:\n' + dados.erros.join('\n'));
const ctx = criarContexto(dados);
const ids = [...dados.beys.keys()].sort();
const regras = dados.regras;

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
cena.add(malhaEstadio(compilarEstadio('bb10', dados)));
const rastros = CORES.map((c) => new Rastro(4000, c));
const marcadores = CORES.map(() => new THREE.Mesh(new THREE.SphereGeometry(0.0015), new THREE.MeshBasicMaterial({ color: 0x33ff88 })));
const choques = new Choques();
cena.add(...rastros.map((r) => r.linha), ...marcadores, choques.grupo);

const indices: [number, number] = [0, Math.min(1, ids.length - 1)];
let rodada: Rodada;
let beys: THREE.Group[] = [];
let pausado = false;
let lento = false;

// claude---(batalha-semente) cada lançamento sorteia uma semente; a semente fica no HUD para repetir
const sementeNova = (): number => (crypto.getRandomValues(new Uint32Array(1))[0] as number) % 1000000;
let semente = sementeNova();

function lancar(repetir = false): void {
  if (!repetir) semente = sementeNova();
  rodada = novaRodada(ctx, ids[indices[0]] as string, ids[indices[1]] as string, semente);
  for (const b of beys) cena.remove(b);
  beys = rodada.specs.map((spec, lado) => grupoBey(spec, CORES[lado] as number));
  cena.add(...beys);
  rastros.forEach((r) => r.limpar());
  choques.limpar();
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') pausado = !pausado;
  else if (e.code === 'KeyR') lancar(e.shiftKey);
  else if (e.code === 'KeyL') lento = !lento;
  else if (/^Digit[1-9]$/.test(e.code) && Number(e.code.slice(5)) <= ids.length) {
    indices[e.shiftKey ? 1 : 0] = Number(e.code.slice(5)) - 1;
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
  if (!pausado && !rodada.resultado) acumulado += real * (lento ? 0.1 : 1);
  for (let i = 0; acumulado >= DT && i < 400 && !rodada.resultado; i++) {
    acumulado -= DT;
    for (const k of avancar(rodada, ctx)) choques.adicionar(k.ponto, k.normal, k.tick * DT);
    if (i % 8 === 0) {
      rodada.mundo.corpos.forEach((c, lado) => {
        if (!c.ativo) return;
        const p = fundoDaPonta(c);
        rastros[lado]!.adicionar(p.x, p.y, p.z);
      });
    }
  }
  if (rodada.resultado) acumulado = 0; // congela: a rodada acabou
  rodada.mundo.corpos.forEach((c, lado) => {
    const b = beys[lado]!;
    b.position.set(c.p.x, c.p.y, c.p.z);
    b.quaternion.set(c.q.x, c.q.y, c.q.z, c.q.w);
    const m = marcadores[lado]!;
    m.visible = c.contato !== null;
    if (c.contato) m.position.set(c.contato.ponto.x, c.contato.ponto.y, c.contato.ponto.z);
  });
  choques.atualizar(rodada.mundo.tick * DT);
  hud.textContent = textoHud(rodada, regras, { pausado, lento, indices, total: ids.length });
  controles.update();
  renderer.render(cena, camera);
  requestAnimationFrame(quadro);
}

lancar();
requestAnimationFrame(quadro);
