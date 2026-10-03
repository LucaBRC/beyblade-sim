// claude---(visao-batalha)
// Visão de batalha: dois beys no BB-10, com rastro, contato da ponta, choques e HUD do placar.
// Teclas: Espaço pausa · R relança (semente nova) · Shift+R repete a semente · 1–9 bey vermelho ·
// Shift+1–9 bey azul (os 9 primeiros da lista) · L câmera lenta (×0,1). claude---(docs-divergencias)
// claude---(visao-glb) M alterna o modelo (.glb) e o contorno da física (?modo=contorno abre no contorno).
// claude---(vfx) V troca o look (realista · transmissão · transmissão + anime) · Q qualidade · I impacto de teste · C marcas de choque.
// claude---(batalha-lab) E troca o estádio (BB-10 · laboratório; ?estadio=lab abre no lab, e os sliders do lab também
// leem a URL: altura, inclinacao, aberturas, largura, raio).
// claude---(rastro-visao) T troca a fonte do rastro (centro de massa · ponto da ponta; ?rastro=ponta abre na ponta).
// claude---(replay-visao) com a pausa, . avança 1 tick e Shift+. avança 10. ?replay=<nome> abre tests/replays/<nome>.json,
// confere os hashes gravados ao vivo e para no último tick (R recomeça; números, E e o painel F1 não valem no replay).

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { carregarDadosNavegador } from '../../content/dados-navegador.ts';
import type { Dados } from '../../content/carregar.ts';
import { DT } from '../../sim/mundo.ts';
import { CADA_CONTATO, novaRodada } from './batalha.ts';
import type { Rodada } from './batalha.ts';
import { Choques } from './choques.ts';
import { descartarEstadio, montarEstadio } from './estadio-visao.ts'; // claude---(batalha-lab)
import type { EstadioVisao, ModoEstadio } from './estadio-visao.ts';
import { SessaoReplay, carregarReplay, estadioDoReplay, passoAPasso } from './replay-visao.ts'; // claude---(replay-visao)
import { montarPainel, valoresDaUrl } from './lab/painel.ts';
import { textoHud } from './hud.ts';
import { BeyVisual, Modelos } from './modelos-batalha.ts'; // claude---(visao-glb)
import type { ModoVisual } from './modelos-batalha.ts';
import { Ciclo } from './vfx/ciclo.ts'; // claude---(vfx)
import { limiaresDe } from './vfx/niveis.ts';
import { fonteDaUrl } from './vfx/rastro-fonte.ts'; // claude---(rastro-visao)
import { Sfx } from './sfx/sfx.ts'; // claude---(sfx-gemini) N mudo · - e = volume; sons em public/sfx (npm run sfx); começa no 1º clique ou tecla
import { Vfx } from './vfx/vfx.ts';
import { Painel } from './painel.ts'; // claude---(painel)
import { GiroVisual } from './giro-visual.ts'; // claude---(giro-visual)

const CORES = [0xe0504a, 0x5a8dee] as const;

const dados = carregarDadosNavegador();
const hud = document.getElementById('hud') as HTMLDivElement;
hud.style.zIndex = '10'; // claude---(vfx) fica por cima da sobreposição de tela
if (dados.erros.length > 0) console.warn('dados com erro:\n' + dados.erros.join('\n'));
// claude---(batalha-lab) o estádio (e o contexto da rodada) sai de montarEstadio; o painel F1 recompila com o tuning em memória
const busca = new URLSearchParams(location.search);
let modoEstadio: ModoEstadio = busca.get('estadio') === 'lab' ? 'lab' : 'bb10';
let valoresLab = valoresDaUrl(location.search);
let dadosAtuais: Dados = dados;
let estadio = montarEstadio(modoEstadio, dados, valoresLab);
let ctx = estadio.ctx;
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
const controles = new OrbitControls(camera, renderer.domElement);
controles.target.set(0, 0.02, 0);
// claude---(batalha-lab) câmera na proporção do raio de saída (no BB-10 dá os 0,42 m de antes)
const enquadrar = (): void => { camera.position.set(0, 2.27 * estadio.raio, 2.27 * estadio.raio); };
enquadrar();
cena.add(...estadio.malhas);
const painelLab = document.getElementById('painel-lab') as HTMLDivElement;
const mostrarPainelLab = (): void => { painelLab.style.display = modoEstadio === 'lab' ? 'flex' : 'none'; };
/** Troca as malhas e o contexto pelo estádio do modo atual, com o Dados do painel F1. */
function remontarEstadio(d: Dados): void {
  dadosAtuais = d;
  trocarEstadio(montarEstadio(modoEstadio, d, valoresLab));
}
function trocarEstadio(novo: EstadioVisao): void { // claude---(replay-visao) também o estádio do replay
  descartarEstadio(cena, estadio);
  estadio = novo;
  ctx = estadio.ctx;
  cena.add(...estadio.malhas);
}
const marcadores = CORES.map(() => new THREE.Mesh(new THREE.SphereGeometry(0.0015), new THREE.MeshBasicMaterial({ color: 0x33ff88 })));
const choques = new Choques();
choques.grupo.visible = false; // claude---(vfx) as marcas de choque viraram depuração (C): o VFX é o que aparece
cena.add(...marcadores, choques.grupo);
// claude---(vfx) os rastros de linha agora são do Vfx (alimentados no tempo do render)
if (!dados.vfx) throw new Error('data/vfx/impactos.ts não carregou: ' + dados.erros.join('; '));
const vfx = new Vfx({ cena, camera, renderer, hemi, sol, limiares: limiaresDe(dados.vfx), cores: CORES, dtContato: CADA_CONTATO * DT });
const sfx = new Sfx(limiaresDe(dados.vfx), window); // claude---(sfx-gemini)
vfx.nucleo.aoEvento = (ev) => { sfx.aoEvento(ev); if (ev.tipo === 'choque') choques.adicionar({ x: ev.x, y: ev.y, z: ev.z }, { x: ev.nx, y: ev.ny, z: ev.nz }, ev.tick * DT); }; // claude---(sfx-gemini)
vfx.fonte = fonteDaUrl(location.search); // claude---(rastro-visao)
const ciclo = new Ciclo();
const indices: [number, number] = [0, Math.min(1, ids.length - 1)];
let rodada: Rodada;
let beys: THREE.Group[] = [];
const giroVisual = new GiroVisual(cena); // claude---(giro-visual) o giro como o olho vê (G alterna)
let visuais: BeyVisual[] = []; // claude---(visao-glb)
let modo: ModoVisual = new URLSearchParams(location.search).get('modo') === 'contorno' ? 'contorno' : 'modelo';
let pausado = false;
let lento = false;

// claude---(batalha-semente) cada lançamento sorteia uma semente; a semente fica no HUD para repetir
const sementeNova = (): number => (crypto.getRandomValues(new Uint32Array(1))[0] as number) % 1000000;
let semente = Number(new URLSearchParams(location.search).get('semente') ?? sementeNova()); // claude---(visao-glb) ?semente=N repete uma rodada (capturas)
let sessao: SessaoReplay | null = null; // claude---(replay-visao) ?replay=<nome>

function lancar(repetir = false): void {
  if (sessao) { rodada = sessao.nova(); ctx = sessao.ctx; } // claude---(replay-visao) o replay recomeça do zero, com os dados de data/
  else {
    // claude---(painel) valor mexido no painel vale daqui: recompila o content (contexto e malha do estádio) antes de lançar
    painel.aplicar(remontarEstadio); // claude---(batalha-lab)
    if (!repetir) semente = sementeNova();
    rodada = novaRodada(ctx, ids[indices[0]] as string, ids[indices[1]] as string, semente);
  }
  const nomes = sessao ? sessao.replay.beys : [ids[indices[0]], ids[indices[1]]]; // claude---(replay-visao)
  for (const b of beys) cena.remove(b);
  visuais = rodada.specs.map((spec, lado) => new BeyVisual(spec, nomes[lado] as string, CORES[lado] as number, modelos, modo)); // claude---(visao-glb)
  beys = visuais.map((v) => v.raiz);
  cena.add(...beys);
  choques.limpar();
  ciclo.reiniciar(); // claude---(vfx)
  vfx.novaRodada(rodada, ctx);
  sfx.novaRodada(rodada, ctx.omegaLancador); // claude---(sfx-gemini)
}

window.addEventListener('keydown', (e) => {
  if (painel.digitando(e) || !rodada) return; // claude---(painel) digitando num campo do painel; claude---(replay-visao) ou o replay ainda carregando
  if (e.code === 'Space') pausado = !pausado;
  else if (e.code === 'Period' && pausado) passoAPasso(e.shiftKey ? 10 : 1, rodada, ctx, vfx.nucleo, sessao ?? undefined); // claude---(replay-visao)
  else if (e.code === 'KeyR') lancar(e.shiftKey);
  else if (e.code === 'KeyL') lento = !lento;
  else if (e.code === 'KeyV') vfx.proximoLook(); // claude---(vfx)
  else if (e.code === 'KeyQ') vfx.proximaQualidade();
  else if (e.code === 'KeyI') vfx.testeImpacto();
  else if (e.code === 'KeyT') vfx.alternarFonte(); // claude---(rastro-visao)
  else if (e.code === 'KeyM') { modo = modo === 'modelo' ? 'contorno' : 'modelo'; for (const v of visuais) v.definirModo(modo); } // claude---(visao-glb)
  else if (e.code === 'KeyC') choques.grupo.visible = !choques.grupo.visible;
  else if (e.code === 'KeyG') giroVisual.ligado = !giroVisual.ligado; // claude---(giro-visual)
  else if (e.code === 'KeyE' && !sessao) { // claude---(batalha-lab) claude---(replay-visao) E e números não valem no replay
    modoEstadio = modoEstadio === 'bb10' ? 'lab' : 'bb10';
    remontarEstadio(dadosAtuais);
    enquadrar();
    mostrarPainelLab();
    lancar(true);
  }
  else if (/^Digit[1-9]$/.test(e.code) && Number(e.code.slice(5)) <= ids.length && !sessao) { // claude---(replay-visao)
    indices[e.shiftKey ? 1 : 0] = Number(e.code.slice(5)) - 1;
    lancar();
  }
  else sfx.tecla(e.code); // claude---(sfx-gemini)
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
  (sessao ?? ciclo).quadro(real, lento ? 0.1 : 1, pausado, rodada, ctx, vfx.nucleo); // claude---(replay-visao) o replay anda até o último tick
  vfx.aposCiclo(real);
  sfx.quadro(rodada, pausado, vfx.tRender); // claude---(sfx-gemini)
  vfx.aplicarPoses(beys);
  giroVisual.aplicar(beys, rodada.mundo.corpos, vfx.tRender); // claude---(giro-visual)
  rodada.mundo.corpos.forEach((c, lado) => {
    const m = marcadores[lado]!;
    m.visible = c.contato !== null && vfx.nucleo.poses.ultimo <= vfx.nucleo.tickRender;
    if (c.contato) m.position.set(c.contato.ponto.x, c.contato.ponto.y, c.contato.ponto.z);
  });
  choques.atualizar(vfx.tRender);
  // claude---(batalha-lab) a primeira linha do HUD diz o estádio; claude---(replay-visao) no replay, a conferência
  hud.textContent = (sessao ? sessao.texto(rodada) : `${estadio.rotulo} · E troca o estádio`) + '\n' + textoHud(rodada, regras, { pausado, lento, indices, total: ids.length, vfx: vfx.rotulo(), visual: modo }) + painel.linhaHud() + sfx.linhaHud(); // claude---(sfx-gemini)
  vfx.antesDeControles();
  controles.update();
  vfx.depoisDeControles();
  vfx.render();
  requestAnimationFrame(quadro);
}

// claude---(batalha-lab) sliders do lab: mudar recompila o estádio e relança com a mesma semente
montarPainel(painelLab, valoresLab, (v) => { valoresLab = v; remontarEstadio(dadosAtuais); lancar(true); });
mostrarPainelLab();
// claude---(replay-visao) com ?replay=<nome>, busca o JSON (fetch, o Vite serve o arquivo cru) antes da primeira rodada
const nomeReplay = busca.get('replay');
(nomeReplay === null ? Promise.resolve(null) : carregarReplay(nomeReplay).then((r) => new SessaoReplay(nomeReplay, r, dados)))
  .then((s) => {
    sessao = s;
    if (s) { s.nova(); trocarEstadio(estadioDoReplay(s)); enquadrar(); painelLab.style.display = 'none'; } // sem sliders mesmo com ?estadio=lab
    lancar(true); // claude---(visao-glb) a primeira rodada usa a semente de partida (aleatória ou ?semente=N)
    requestAnimationFrame(quadro);
  })
  .catch((e: unknown) => { hud.textContent = `replay: ${e instanceof Error ? e.message : String(e)}`; });
