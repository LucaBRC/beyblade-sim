// claude---(visao-batalha)
// Visão de batalha: dois beys no BB-10, com rastro, contato da ponta, choques e HUD do placar.
// Teclas: Espaço pausa · R relança (semente nova) · Shift+R repete a semente · 1–4 bey vermelho ·
// Shift+1–4 bey azul · L câmera lenta (×0,1).
// claude---(visao-glb) M alterna o modelo (.glb) e o contorno da física (?modo=contorno abre no contorno).
// claude---(vfx) V troca o look (realista · transmissão · transmissão + anime) · Q qualidade · I impacto de teste · C marcas de choque.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { carregarDadosNavegador } from '../../content/dados-navegador.ts';
import { compilarEstadio } from '../../content/compilar-estadio.ts';
import { DT } from '../../sim/mundo.ts';
import { CADA_CONTATO, criarContexto, novaRodada } from './batalha.ts';
import type { Rodada } from './batalha.ts';
import { Choques } from './choques.ts';
import { malhaEstadio } from './cena.ts';
import { textoHud } from './hud.ts';
import { BeyVisual, Modelos } from './modelos-batalha.ts'; // claude---(visao-glb)
import type { ModoVisual } from './modelos-batalha.ts';
import { Ciclo } from './vfx/ciclo.ts'; // claude---(vfx)
import { limiaresDe } from './vfx/niveis.ts';
import { Vfx } from './vfx/vfx.ts';
import { Painel } from './painel.ts'; // claude---(painel)

const CORES = [0xe0504a, 0x5a8dee] as const;

const dados = carregarDadosNavegador();
const hud = document.getElementById('hud') as HTMLDivElement;
hud.style.zIndex = '10'; // claude---(vfx) fica por cima da sobreposição de tela
if (dados.erros.length > 0) console.warn('dados com erro:\n' + dados.erros.join('\n'));
let ctx = criarContexto(dados); // claude---(painel) let: o painel recompila com o tuning em memória
const painel = new Painel(dados, new URLSearchParams(location.search).has('painel')); // claude---(painel) F1
const ids = [...dados.beys.keys()].sort();
const regras = dados.regras;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
const modelos = new Modelos(renderer); // claude---(visao-glb) ambiente só nos materiais do glb
const cena = new THREE.Scene();
cena.background = new THREE.Color(0x15171c);
const hemi = new THREE.HemisphereLight(0xffffff, 0x334455, 1.2); // claude---(vfx) o look mexe na intensidade
cena.add(hemi);
const sol = new THREE.DirectionalLight(0xffffff, 1.5);
sol.position.set(0.3, 1, 0.2);
cena.add(sol);
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.005, 10);
camera.position.set(0, 0.42, 0.42);
const controles = new OrbitControls(camera, renderer.domElement);
controles.target.set(0, 0.02, 0);
let malha = malhaEstadio(compilarEstadio('bb10', dados)); // claude---(painel) let
cena.add(malha);
const marcadores = CORES.map(() => new THREE.Mesh(new THREE.SphereGeometry(0.0015), new THREE.MeshBasicMaterial({ color: 0x33ff88 })));
const choques = new Choques();
choques.grupo.visible = false; // claude---(vfx) as marcas de choque viraram depuração (C): o VFX é o que aparece
cena.add(...marcadores, choques.grupo);
// claude---(vfx) os rastros de linha agora são do Vfx (alimentados no tempo do render)
if (!dados.vfx) throw new Error('data/vfx/impactos.ts não carregou: ' + dados.erros.join('; '));
const vfx = new Vfx({ cena, camera, renderer, hemi, sol, limiares: limiaresDe(dados.vfx), cores: CORES, dtContato: CADA_CONTATO * DT });
vfx.nucleo.aoEvento = (ev) => { if (ev.tipo === 'choque') choques.adicionar({ x: ev.x, y: ev.y, z: ev.z }, { x: ev.nx, y: ev.ny, z: ev.nz }, ev.tick * DT); };
const ciclo = new Ciclo();

const indices: [number, number] = [0, Math.min(1, ids.length - 1)];
let rodada: Rodada;
let beys: THREE.Group[] = [];
let visuais: BeyVisual[] = []; // claude---(visao-glb)
let modo: ModoVisual = new URLSearchParams(location.search).get('modo') === 'contorno' ? 'contorno' : 'modelo';
let pausado = false;
let lento = false;

// claude---(batalha-semente) cada lançamento sorteia uma semente; a semente fica no HUD para repetir
const sementeNova = (): number => (crypto.getRandomValues(new Uint32Array(1))[0] as number) % 1000000;
let semente = Number(new URLSearchParams(location.search).get('semente') ?? sementeNova()); // claude---(visao-glb) ?semente=N repete uma rodada (capturas)

function lancar(repetir = false): void {
  // claude---(painel) valor mexido no painel vale daqui: recompila o content (contexto e malha do estádio) antes de lançar
  painel.aplicar((d) => {
    ctx = criarContexto(d);
    const nova = malhaEstadio(compilarEstadio('bb10', d));
    cena.remove(malha);
    malha.geometry.dispose();
    malha = nova;
    cena.add(malha);
  });
  if (!repetir) semente = sementeNova();
  rodada = novaRodada(ctx, ids[indices[0]] as string, ids[indices[1]] as string, semente);
  for (const b of beys) cena.remove(b);
  visuais = rodada.specs.map((spec, lado) => new BeyVisual(spec, ids[indices[lado as 0 | 1]] as string, CORES[lado] as number, modelos, modo)); // claude---(visao-glb)
  beys = visuais.map((v) => v.raiz);
  cena.add(...beys);
  choques.limpar();
  ciclo.reiniciar(); // claude---(vfx)
  vfx.novaRodada(rodada, ctx);
}

window.addEventListener('keydown', (e) => {
  if (painel.digitando(e)) return; // claude---(painel) digitando num campo do painel
  if (e.code === 'Space') pausado = !pausado;
  else if (e.code === 'KeyR') lancar(e.shiftKey);
  else if (e.code === 'KeyL') lento = !lento;
  else if (e.code === 'KeyV') vfx.proximoLook(); // claude---(vfx)
  else if (e.code === 'KeyQ') vfx.proximaQualidade();
  else if (e.code === 'KeyI') vfx.testeImpacto();
  else if (e.code === 'KeyM') { modo = modo === 'modelo' ? 'contorno' : 'modelo'; for (const v of visuais) v.definirModo(modo); } // claude---(visao-glb)
  else if (e.code === 'KeyC') choques.grupo.visible = !choques.grupo.visible;
  else if (/^Digit[1-9]$/.test(e.code) && Number(e.code.slice(5)) <= ids.length) {
    indices[e.shiftKey ? 1 : 0] = Number(e.code.slice(5)) - 1;
    lancar();
  }
});
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  vfx.redimensionar(window.innerWidth, window.innerHeight); // claude---(vfx)
});

// claude---(vfx) o laço de quadro: ciclo (alimenta o sim) → VFX → poses pelo tempo do render → desenho
let anterior = performance.now();
function quadro(agora: number): void {
  const real = Math.min(0.05, (agora - anterior) / 1000);
  anterior = agora;
  ciclo.quadro(real, lento ? 0.1 : 1, pausado, rodada, ctx, vfx.nucleo);
  vfx.aposCiclo(real);
  vfx.aplicarPoses(beys);
  rodada.mundo.corpos.forEach((c, lado) => {
    const m = marcadores[lado]!;
    m.visible = c.contato !== null && vfx.nucleo.poses.ultimo <= vfx.nucleo.tickRender;
    if (c.contato) m.position.set(c.contato.ponto.x, c.contato.ponto.y, c.contato.ponto.z);
  });
  choques.atualizar(vfx.tRender);
  hud.textContent = textoHud(rodada, regras, { pausado, lento, indices, total: ids.length, vfx: vfx.rotulo(), visual: modo }) + painel.linhaHud(); // claude---(painel)
  vfx.antesDeControles();
  controles.update();
  vfx.depoisDeControles();
  vfx.render();
  requestAnimationFrame(quadro);
}

lancar(true); // claude---(visao-glb) a primeira rodada usa a semente de partida (aleatória ou ?semente=N)
requestAnimationFrame(quadro);
