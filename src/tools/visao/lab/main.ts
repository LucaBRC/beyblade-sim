// claude---(arena-lab)
// Visão do estádio de laboratório: dois beys no lab-padrao mexido pelos sliders (painel.ts), com o chão
// analítico e a parede sólida (malha-lab.ts). Reusa a rodada da visão de batalha (novaRodada/avancar).
// Teclas: Espaço pausa · R recomeça. URL: os sliders (painel.ts) e mais
//   a, b (ids dos beys) · avanco (s simulados antes do primeiro quadro) · vista (alto | lado).

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { carregarDadosNavegador } from '../../../content/dados-navegador.ts';
import { resolver } from '../../../content/carregar.ts';
import { compilarEstadioLab } from '../../../content/compilar-lab.ts';
import { compilarMateriais } from '../../../content/compilar-materiais.ts';
import { criarChaoLab } from '../../../sim/chao-lab.ts';
import { giro } from '../../../sim/corpo.ts';
import { DT } from '../../../sim/mundo.ts';
import { avancar, novaRodada } from '../batalha.ts';
import type { Contexto, Rodada } from '../batalha.ts';
import { grupoBey } from '../contorno-malha.ts';
import { malhaParede, malhaPiso } from './malha-lab.ts';
import { montarPainel, valoresDaUrl, variante } from './painel.ts';
import type { ValoresLab } from './painel.ts';

const CORES = [0xe0504a, 0x5a8dee] as const;
const busca = new URLSearchParams(location.search);
const dados = carregarDadosNavegador();
if (dados.erros.length > 0) console.warn('dados com erro:\n' + dados.erros.join('\n'));
const base = dados.laboratorios.get('lab-padrao');
if (!base) throw new Error('data/estadios/lab-padrao.ts não carregou: ' + dados.erros.join('; '));
const materiais = compilarMateriais(dados);
const omegaLancador = dados.fisica ? resolver(dados.fisica.lancadorRpm, 'fisica.lancadorRpm', dados.tuning) : 500;
const ids = [busca.get('a') ?? 'storm-pegasus-105rf', busca.get('b') ?? 'meteo-l-drago-lw105lf'] as const;

const hud = document.getElementById('hud') as HTMLDivElement;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
const cena = new THREE.Scene();
cena.background = new THREE.Color(0x15171c);
cena.add(new THREE.HemisphereLight(0xffffff, 0x334455, 1.3));
const sol = new THREE.DirectionalLight(0xffffff, 1.6);
sol.position.set(0.3, 1, 0.2);
cena.add(sol);
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.005, 10);
const controles = new OrbitControls(camera, renderer.domElement);
controles.target.set(0, 0.01, 0);

let estadio: THREE.Object3D[] = [];
let beys: THREE.Group[] = [];
let ctx!: Contexto; // montados em recomecar(), antes do primeiro uso
let rodada!: Rodada;
let pausado = false;
let valores: ValoresLab = valoresDaUrl(location.search);

/** Recompila o estádio com os valores, refaz as malhas e lança uma rodada nova. */
function recomecar(v: ValoresLab): void {
  valores = v;
  const lab = compilarEstadioLab(variante(base!, v), dados.tuning);
  const chao = criarChaoLab(lab.parametros);
  ctx = { dados, chao, materiais, arena: lab.arena, omegaLancador };
  for (const o of [...estadio, ...beys]) cena.remove(o);
  const parede = malhaParede(chao);
  estadio = [malhaPiso(chao, lab.arena.raioFora + 0.03), ...(parede ? [parede] : [])];
  rodada = novaRodada(ctx, ids[0], ids[1], v.semente);
  beys = rodada.specs.map((spec, lado) => grupoBey(spec, CORES[lado] as number));
  cena.add(...estadio, ...beys);
  const r = lab.arena.raioFora;
  if (busca.get('vista') === 'alto') camera.position.set(0, 2.6 * r, 0.25 * r);
  else camera.position.set(0, 1.25 * r, 1.65 * r);
}

function poses(): void {
  rodada.mundo.corpos.forEach((c, lado) => {
    const b = beys[lado]!;
    b.position.set(c.p.x, c.p.y, c.p.z);
    b.quaternion.set(c.q.x, c.q.y, c.q.z, c.q.w);
  });
}

function textoHud(): string {
  const t = rodada.mundo.tick * DT;
  const linhas = [
    `laboratório · parede ${valores.altura} mm a ${valores.inclinacao}° · ${valores.aberturas} aberturas de ${valores.largura}° · piso ${valores.raio} mm`,
    `t ${t.toFixed(2)} s · semente ${valores.semente}${pausado ? ' · PAUSA' : ''}`,
    ...rodada.mundo.corpos.map((c, i) => `${i === 0 ? 'vermelho' : 'azul    '} ${c.spec.nome}  ${((Math.abs(giro(c)) * 60) / (2 * Math.PI)).toFixed(0)} rpm${c.ativo ? '' : '  (fora)'}`),
    ...rodada.fatos.map((f) => {
      const quem = 'corpo' in f ? (f.corpo === 0 ? 'vermelho' : 'azul') : '';
      if (f.tipo === 'saiu') return `${quem} saiu ${f.saida === null ? 'por cima da parede' : `pela abertura ${f.saida}`}`;
      return f.tipo === 'parou' ? `${quem} parou (${f.motivo})` : null;
    }).filter((x): x is string => x !== null),
    'Espaço pausa · R recomeça',
  ];
  return linhas.join('\n');
}

montarPainel(document.getElementById('painel') as HTMLDivElement, valores, recomecar);
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') pausado = !pausado;
  else if (e.code === 'KeyR') recomecar(valores);
});
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const ativa = () => rodada.mundo.tick === 0 || rodada.mundo.corpos.some((c) => c.ativo);
recomecar(valores);
const avanco = Number(busca.get('avanco') ?? 0);
for (let t = 0; Number.isFinite(avanco) && t < avanco / DT && ativa(); t++) avancar(rodada, ctx);

let anterior = performance.now();
function quadro(agora: number): void {
  const real = Math.min(0.05, (agora - anterior) / 1000);
  anterior = agora;
  if (!pausado) for (let k = 0; k < Math.round(real / DT) && ativa(); k++) avancar(rodada, ctx);
  poses();
  hud.textContent = textoHud();
  controles.update();
  renderer.render(cena, camera);
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);
