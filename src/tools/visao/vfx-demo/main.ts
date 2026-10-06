// claude---(vfx-opus)
// Demonstração das direções de VFX (A anime, B transmissão, C grafismo) sobre o BB-10 e os beys .glb de verdade.
// ?direcao=A|B|C&cena=<id> monta a FOLHA: os 8 instantes da cena, com o tempo andando em passos fixos (não no rAF),
// desenhados lado a lado num canvas 2D. window.__pronto = true quando a folha está pronta (a captura espera por ele).
// ?medir=A|B|C|0 mede o custo da GPU (medir.ts). Não usa o sim: as poses e os eventos vêm do roteiro (cenas.ts).

import * as THREE from 'three';
import { carregarDadosNavegador } from '../../../content/dados-navegador.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import { montarEstadio } from '../estadio-visao.ts';
import { valoresDaUrl } from '../lab/painel.ts';
import { BeyVisual, Modelos } from '../modelos-batalha.ts';
import { montarPalco } from '../palco-batalha.ts';
import { limiaresDe } from '../vfx/niveis.ts';
import { rgb } from '../vfx/looks.ts';
import { PosProcesso } from '../vfx/posprocesso.ts';
import { aquecerVfx } from '../vfx/aquecer.ts';
import { DIRECOES } from '../vfx/direcoes/index.ts';
import { MotorDirecoes } from '../vfx/direcoes/motor.ts';
import { TelaDirecoes } from '../vfx/direcoes/tela-direcoes.ts';
import { TODAS } from './todas.ts';
import type { PoseDemo } from './cenas.ts';
import { medirGpu } from './medir.ts';

const W = 640, H = 360, PASSO = 1 / 480;
const CORES = [0xe0504a, 0x5a8dee] as const;
const IDS = ['meteo-l-drago-lw105lf', 'storm-pegasus-105rf'] as const;
const busca = new URLSearchParams(location.search);
const sigla = busca.get('direcao') ?? busca.get('medir') ?? 'A';
const direcao = DIRECOES.find((d) => d.sigla === sigla) ?? null;
const cena = TODAS.find((c) => c.id === busca.get('cena')) ?? TODAS[0]!;
const medir = busca.has('medir');

const dados = carregarDadosNavegador();
const estadio = montarEstadio('bb10', dados, valoresDaUrl(''));
const altura = (x: number, z: number): number => estadio.ctx.chao.altura(x, z);
const { renderer, cena: mundo, hemi, sol, camera } = montarPalco();
renderer.setPixelRatio(1);
if (!medir) renderer.setSize(W, H);
camera.aspect = medir ? innerWidth / innerHeight : W / H;
camera.updateProjectionMatrix();
mundo.add(...estadio.malhas);
const pos = new PosProcesso(renderer, mundo, camera);
const cores = CORES.map(rgb);
const motor = new MotorDirecoes(limiaresDe(dados.vfx!), cores, 10 * 0.0005);
const tela = new TelaDirecoes(mundo, motor, cores);
motor.direcao = direcao;
if (cena.id !== 'lancamento') motor.semVoo();
if (direcao) {
  mundo.background = new THREE.Color(direcao.palco.fundo);
  hemi.intensity = direcao.palco.hemi; sol.intensity = direcao.palco.sol;
}
pos.configurar(direcao?.palco.bloom ?? null);
if (direcao?.sigla === 'Q') tela.quarks.ativar(true); // claude---(vfx-quarks)

const modelos = new Modelos(renderer);
const specs = IDS.map((id) => compilarBey(id, dados));
await Promise.all(IDS.map((id) => modelos.carregar(id)));
const beys = specs.map((s, i) => new BeyVisual(s, IDS[i]!, CORES[i]!, modelos, 'modelo'));
mundo.add(...beys.map((b) => b.raiz));
await new Promise((r) => setTimeout(r, 50)); // o .then do BeyVisual põe o glb no grupo
await tela.quarks.pronto(); // claude---(vfx-quarks)
await aquecerVfx({ renderer, camera, cena: mundo }, pos, tela.preparar());

const pd: PoseDemo = { x: 0, z: 0, h: 0, ativo: true };
/** Põe os beys e as poses do motor no instante t (velocidade por diferença de 1 ms). */
function posar(t: number): void {
  beys.forEach((b, lado) => {
    cena.pose(t - 0.001, lado, pd); const x0 = pd.x, z0 = pd.z;
    cena.pose(t, lado, pd);
    const piso = altura(pd.x, pd.z), s = specs[lado]!, p = motor.poses[lado]!;
    b.raiz.visible = pd.ativo || pd.h > -0.5;
    b.raiz.position.set(pd.x, piso + pd.h + s.l, pd.z);
    b.raiz.rotation.set(0, (lado === 0 ? 1 : -1) * t * 45, 0);
    Object.assign(
      p, { x: pd.x, y: piso + pd.h + s.l, z: pd.z, px: pd.x, py: piso + pd.h, pz: pd.z, vx: (pd.x - x0) / 0.001, vz: (pd.z - z0) / 0.001, ativo: pd.ativo }
    );
  });
}

function olhar(): void {
  const [ax, az] = cena.alvo, y = altura(ax, az), d = cena.distancia;
  camera.position.set(ax, y + d * 0.62, az + d * 0.78);
  camera.lookAt(ax, y + 0.01, az);
}

let t = 0;
function andar(ate: number): void {
  while (t + PASSO <= ate + 1e-9) {
    cena.eventos(t, t + PASSO, (ev, n) => motor.evento(ev, n), altura);
    t += PASSO;
    posar(t);
    motor.quadro(PASSO, t, altura);
    tela.alimentar(t);
    tela.passoQuarks(PASSO); // claude---(vfx-quarks)
  }
}

if (medir) await medirGpu({ renderer, pos, motor, tela, camera, posar, andar: (x: number) => andar(x), olhar, cenas: TODAS, direcao: sigla,
  ligar: (sim) => { if (!sim) tela.esconder(); pos.configurar(sim ? direcao?.palco.bloom ?? null : null); } });
else {
  const folha = document.getElementById('folha') as HTMLCanvasElement, g = folha.getContext('2d')!;
  const TOPO = 56;
  folha.width = W * 4; folha.height = H * 2 + TOPO;
  g.fillStyle = '#0d0f14'; g.fillRect(0, 0, folha.width, folha.height);
  g.fillStyle = '#e8e8e8'; g.font = '600 26px Segoe UI, sans-serif';
  g.fillText(`${direcao?.nome ?? 'sem efeito'} · ${cena.titulo}`, 18, 37);
  olhar();
  cena.quadros.forEach((tq, i) => {
    andar(tq);
    tela.escrever(t, camera, H);
    pos.render();
    const x = (i % 4) * W, y = TOPO + Math.floor(i / 4) * H;
    g.drawImage(renderer.domElement, x, y, W, H);
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(x + 8, y + 8, 92, 26);
    g.fillStyle = '#fff'; g.font = '16px Consolas, monospace'; g.fillText(`${(tq * 1000).toFixed(0)} ms`, x + 16, y + 27);
  });
  g.strokeStyle = '#0d0f14'; g.lineWidth = 4;
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * W, TOPO); g.lineTo(i * W, TOPO + 2 * H); g.stroke(); }
  g.beginPath(); g.moveTo(0, TOPO + H); g.lineTo(4 * W, TOPO + H); g.stroke();
  renderer.domElement.style.display = 'none';
  (window as unknown as { __pronto: boolean }).__pronto = true;
}
