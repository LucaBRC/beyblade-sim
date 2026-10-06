// claude---(visao-batalha)
// Visão de batalha: dois beys no estádio, com rastro, contato da ponta, choques, VFX, som e HUD do placar.
// Teclas e parâmetros de URL: src/tools/visao/LEIA-ME.md. claude---(main-enxuto) o palco saiu para palco-batalha.ts
import * as THREE from 'three';
import { carregarDadosNavegador } from '../../content/dados-navegador.ts';
import type { Dados } from '../../content/carregar.ts';
import { DT } from '../../sim/mundo.ts';
import { CADA_CONTATO, novaRodada } from './batalha.ts';
import type { Rodada } from './batalha.ts';
import { Depuracao } from './depuracao.ts'; // claude---(debug-c) o C virou o modo de depuração inteiro
import { descartarEstadio, montarEstadio } from './estadio-visao.ts'; // claude---(batalha-lab)
import type { EstadioVisao, ModoEstadio } from './estadio-visao.ts';
import { idsDosEstadios, proximoEstadio, estadioDaUrl } from './ciclo-estadio.ts'; // claude---(arenas-codex) claude---(integra-assets)
import { SessaoReplay, carregarReplay, estadioDoReplay, passoAPasso } from './replay-visao.ts'; // claude---(replay-visao)
import { montarPainel, valoresDaUrl } from './lab/painel.ts';
import { textoHud } from './hud.ts';
import { mostrarAviso } from './aviso-resultado.ts'; // claude---(pos-rodada)
import { BeyVisual, Modelos } from './modelos-batalha.ts'; // claude---(visao-glb)
import type { ModoVisual } from './modelos-batalha.ts';
import { Ciclo } from './vfx/ciclo.ts'; // claude---(vfx)
import { limiaresDe } from './vfx/niveis.ts';
import { fonteDaUrl } from './vfx/rastro-fonte.ts'; // claude---(rastro-visao)
import { lerOpcoes3ds } from './opcoes-3ds.ts'; import { Sfx } from './sfx/sfx.ts'; // claude---(leva-efeitos-sons) as opções dos efeitos e dos sons do 3DS // claude---(sfx-gemini) N mudo · - e = volume; sons em public/sfx (npm run sfx); começa no 1º clique ou tecla
import { Vfx } from './vfx/vfx.ts';
import { Painel } from './painel.ts'; // claude---(painel)
import { dadosComSalvos } from '../painel/cliente-salvar.ts'; // claude---(salvar-exe)
import { GiroVisual } from './giro-visual.ts'; // claude---(giro-visual)
import { montarPalco } from './palco-batalha.ts'; // claude---(main-enxuto)
import { TelaLancamento } from './lancamento/tela-lancamento.ts'; import { CenaExtra } from './cena-extra.ts'; /* claude---(leva-lancador-cenario) */ // claude---(tela-lancamento) a barra de força antes do lançamento
import { AjusteDoDono } from './selecao/ajuste.ts'; // claude---(painel-j)
import { CanalArcade, type GolpesLigados } from './canal-arcade.ts'; // claude---(janela-arcade) claude---(painel-b)
import { ModosDaBatalha } from './modos-visao.ts'; // claude---(sistema-4d) K / Shift+K ciclam o modo (4D, dual-spin) do vermelho / azul
import { InterfaceBatalha } from './interface-batalha.ts'; import { instalarSalvarRodada } from './salvar-rodada.ts'; // claude---(replay-tela) F9 salva a rodada
import { MetalTela } from './vfx/direcoes/metal-tela.ts'; // claude---(vfx-astra)
import { Impacto } from './impacto/impacto.ts'; // claude---(impacto-arena) o look padrão: câmera viva (O), soco, tremor, ondas, luzes, fim // claude---(selecao-hud) seleção (S), transição, HUD novo e texto técnico (H)
const CORES = [0xe0504a, 0x5a8dee] as const;
const dados = await dadosComSalvos(carregarDadosNavegador(), location.search); // claude---(salvar-exe) no app, os ajustes salvos valem por cima do tuning empacotado
const hud = document.getElementById('hud') as HTMLDivElement;
hud.style.zIndex = '10'; // claude---(vfx) fica por cima da sobreposição de tela
if (dados.erros.length > 0) console.warn('dados com erro:\n' + dados.erros.join('\n'));
// claude---(batalha-lab) o estádio (e o contexto da rodada) sai de montarEstadio; o painel F1 recompila com o tuning em memória
const busca = new URLSearchParams(location.search);
let modoEstadio: ModoEstadio = estadioDaUrl(busca.get('estadio'), idsDosEstadios(dados)); // claude---(arenas-codex)
let valoresLab = valoresDaUrl(location.search);
let dadosAtuais: Dados = dados;
let estadio = montarEstadio(modoEstadio, dados, valoresLab);
let ctx = estadio.ctx;
const painel = new Painel(dados, new URLSearchParams(location.search).has('painel')); // claude---(painel) F1
const ids = [...dados.beys.keys()].sort();
const regras = dados.regras;
const { renderer, cena, hemi, sol, camera, controles } = montarPalco(); // claude---(main-enxuto)
const modelos = new Modelos(renderer); // claude---(visao-glb) ambiente só nos materiais do glb
// claude---(batalha-lab) câmera na proporção do raio de saída (no BB-10 dá os 0,42 m de antes)
const enquadrar = (): void => { const k = estadio.ctx.mesa ? 2.9 : 2.27; camera.position.set(0, k * estadio.raio, k * estadio.raio); }; // claude---(pos-rodada) abre para a mesa
enquadrar();
cena.add(...estadio.malhas);
const painelLab = document.getElementById('painel-lab') as HTMLDivElement;
const mostrarPainelLab = (): void => { painelLab.style.display = modoEstadio === 'lab-padrao' ? 'flex' : 'none'; }; // claude---(arenas-codex)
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
const depuracao = new Depuracao(CORES); // claude---(debug-c) marcas de choque, vetores, rastro e ponto verde só no C
cena.add(...marcadores, depuracao.grupo);
// claude---(vfx) os rastros de linha agora são do Vfx (alimentados no tempo do render)
if (!dados.vfx) throw new Error('data/vfx/impactos.ts não carregou: ' + dados.erros.join('; '));
const vfx = new Vfx({ cena, camera, renderer, hemi, sol, limiares: limiaresDe(dados.vfx), cores: CORES, dtContato: CADA_CONTATO * DT });
const impacto = new Impacto({ vfx, camera, controles, cena, limiares: limiaresDe(dados.vfx), raio: () => estadio.raio, enquadrar, ocupado: (e) => painel.digitando(e) || ui.bloqueia }); // claude---(impacto-arena)
const metal = new MetalTela(vfx, camera, controles); // claude---(vfx-astra)
modelos.preparar = (o) => vfx.aquecer(o); // claude---(vfx-desempenho) shaders do glb compilados antes de ele aparecer
impacto.preparar(); const aquecida = vfx.aquecer(); // claude---(impacto-arena) as malhas das ondas entram no aquecimento // claude---(vfx-desempenho) cena e bloom, em paralelo com o carregamento
const sfx = new Sfx(limiaresDe(dados.vfx), window); // claude---(sfx-gemini)
vfx.nucleo.aoEvento = (ev) => { sfx.aoEvento(ev); impacto.aoEvento(ev); }; // claude---(sfx-gemini) claude---(impacto-arena)
{ const aoTick = vfx.nucleo.aoTick.bind(vfx.nucleo); vfx.nucleo.aoTick = (r, ch) => { depuracao.registrar(r, ch); if (metal.ativo) vfx.ponte.motor.golpesMetal.registrar(r.mundo.tick, r.controle?.controles.ver()); aoTick(r, ch); /* claude---(vfx-astra) */ }; } // claude---(debug-c)
vfx.fonte = fonteDaUrl(location.search); // claude---(rastro-visao)
const ciclo = new Ciclo();
const indices: [number, number] = [0, Math.min(1, ids.length - 1)];
// claude---(integra-modelos) ?beys=a,b escolhe o par da primeira rodada (capturas); id que não existe fica no padrão
(busca.get('beys') ?? '').split(',').slice(0, 2).forEach((id, lado) => { const i = ids.indexOf(id); if (i >= 0) indices[lado] = i; });
const modos4d = new ModosDaBatalha(), ajustes = new AjusteDoDono(() => dadosAtuais) /* claude---(atributos-v3) */; // claude---(sistema-4d) claude---(painel-j) ajustes: ATK/DEF/STA do dono (seleção), lembrado por bey; vale em todo lançamento
const idsDaRodada = (): [string, string] => [ids[indices[0]] as string, ids[indices[1]] as string];
let rodada: Rodada;
let beys: THREE.Group[] = [];
const giroVisual = new GiroVisual(); // claude---(giro-visual) o giro como o olho vê (G alterna)
let visuais: BeyVisual[] = []; // claude---(visao-glb)
let modo: ModoVisual = new URLSearchParams(location.search).get('modo') === 'contorno' ? 'contorno' : 'modelo';
let pausado = false;
let lento = false;

// claude---(batalha-semente) cada lançamento sorteia uma semente; a semente fica no HUD para repetir
const sementeNova = (): number => (crypto.getRandomValues(new Uint32Array(1))[0] as number) % 1000000;
let semente = Number(new URLSearchParams(location.search).get('semente') ?? sementeNova()); // claude---(visao-glb) ?semente=N repete uma rodada (capturas)
let sessao: SessaoReplay | null = null; // claude---(replay-visao) ?replay=<nome>
const canal = new CanalArcade({ painel, ids, indices, lancar, semente: () => semente, replay: () => sessao !== null, golpes: (): GolpesLigados => ui.golpes() }, dados); // claude---(janela-arcade) J abre a janela // claude---(painel-b) o painel F
// claude---(selecao-hud) troca de estádio da tecla E e da seleção (sem lançar)
const irParaEstadio = (id: string): void => { modoEstadio = id; remontarEstadio(dadosAtuais); enquadrar(); mostrarPainelLab(); };
const ui = new InterfaceBatalha({ get dados() { return dadosAtuais; } /* claude---(atributos-v3) */, ids, indices, modos: modos4d, limiares: limiaresDe(dados.vfx), hudTexto: hud, estadioAtual: () => modoEstadio, rotuloEstadio: () => estadio.rotulo,
  segura: (): boolean => !impacto.fimLiberado, /* claude---(fim-epico) */ metal: () => ({ ativo: metal.ativo, tick: vfx.nucleo.tickRender, vencedor: metal.vencedorLiberado, estado: vfx.ponte.motor.golpesMetal.estado }), /* claude---(vfx-astra) */ irParaEstadio, lancar, replay: () => sessao !== null, digitando: (e) => painel.digitando(e), preset: () => canal.rotulo(), ajuste: ajustes, lookAtual: () => vfx.lookAtual().nome, oficinaLigada: () => (painel.valorDe('arcade.oficina.ligado') ?? 0) >= 0.5, serieLigada: () => (painel.valorDe('arcade.partida.serie') ?? 0) >= 0.5 /* claude---(batalha-serie-relogio) */ }, busca); // claude---(vfx-gemini-a) claude---(oficina-tela) o toggle da Oficina // claude---(selecao-hud) claude---(preset-realista) o preset no HUD
const tela = new TelaLancamento({ digitando: (e) => painel.digitando(e), bloqueado: () => ui.bloqueia, pausado: () => pausado }); instalarSalvarRodada({ rodada: () => (sessao ? undefined : rodada), digitando: (e) => painel.digitando(e) }); const extra = new CenaExtra({ cena, modelos, valor: (k) => painel.valorDe(k), raio: () => estadio.raio }); /* claude---(leva-lancador-cenario) o lançador 3D e o cenário (opções arcade.lancador3d.ligado e arcade.cenario.escolha) */ // claude---(replay-tela) F9 salva a rodada // claude---(tela-lancamento) só com arcade.lancador.ligado
function lancar(repetir = false): void {
  if (sessao) { rodada = sessao.nova(); ctx = sessao.ctx; } // claude---(replay-visao) o replay recomeça do zero, com os dados de data/
  else {
    // claude---(painel) valor mexido no painel vale daqui: recompila o content (contexto e malha do estádio) antes de lançar
    painel.aplicar(remontarEstadio); // claude---(batalha-lab)
    if (!repetir) semente = sementeNova();
    rodada = novaRodada(ctx, ...idsDaRodada(), semente, canal.arcade(), modos4d.para(idsDaRodada()), ajustes.atual(), ui.cpu(), ui.cpuExplicita(), canal.golpes()); // claude---(golpes-no-jogo) painel F // claude---(controles-manuais) a CPU do 2P // claude---(janela-arcade) física pura claude---(sistema-4d) modo de cada lado
  }
  const nomes = sessao ? sessao.replay.beys : [ids[indices[0]], ids[indices[1]]]; // claude---(replay-visao)
  for (const b of beys) cena.remove(b);
  visuais = rodada.specs.map((spec, lado) => new BeyVisual(spec, nomes[lado] as string, CORES[lado] as number, modelos, modo)); // claude---(visao-glb)
  beys = visuais.map((v) => v.raiz);
  cena.add(...beys);
  depuracao.limpar(); // claude---(debug-c)
  ciclo.reiniciar(); lerOpcoes3ds((k) => painel.valorDe(k), busca); // claude---(vfx) claude---(leva-efeitos-sons) efeitos e sons do 3DS: valem a partir desta rodada
  vfx.novaRodada(rodada, ctx);
  sfx.novaRodada(rodada); // claude---(sfx-gemini)
  canal.avisar(); // claude---(janela-arcade) par, semente e valores para a janela
  ui.aoLancar(rodada, nomes as [string, string]); // claude---(selecao-hud)
  tela.aoLancar(rodada, ctx, canal.arcade(), idsDaRodada(), ui.cpu(), sessao === null); extra.aoLancar(rodada, ctx, beys); /* claude---(leva-lancador-cenario) */ // claude---(tela-lancamento) a rodada espera o toque na barra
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
  else if (e.code === 'KeyC') depuracao.alternar(); // claude---(debug-c)
  else if (e.code === 'KeyG') giroVisual.ligado = !giroVisual.ligado; // claude---(giro-visual)
  else if (e.code === 'KeyK' && !sessao) { const lado = e.shiftKey ? 1 : 0; if (modos4d.ciclar(lado, dadosAtuais, idsDaRodada()[lado])) lancar(true); } // claude---(sistema-4d)
  else if (e.code === 'KeyE' && !sessao) { irParaEstadio(proximoEstadio(modoEstadio, idsDosEstadios(dadosAtuais))); lancar(true); } // claude---(batalha-lab) claude---(replay-visao) E e números não valem no replay claude---(selecao-hud) irParaEstadio
  // claude---(sem-troca-numeros) os números não trocam mais de bey na batalha (pedido do dono, 04-10-2026): a troca é pela seleção (S)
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
  anterior = agora; metal.antes(); tela.quadro(real); const parado = pausado || ui.bloqueia || tela.aguardando; // claude---(vfx-astra) claude---(tela-lancamento) parado: a rodada espera o toque na barra
  (sessao ?? ciclo).quadro(real, (lento ? 0.1 : 1) * (rodada.velocidade ?? 1), parado, rodada, ctx, vfx.nucleo); // claude---(replay-visao) o replay anda até o último tick; claude---(arcade-feel) velocidade do jogo (o replay não tem: 1)
  vfx.aposCiclo(real, parado); // claude---(vfx-astra)
  sfx.quadro(rodada, parado, vfx.tRender); // claude---(sfx-gemini) claude---(selecao-hud) mudo com a seleção na frente
  vfx.aplicarPoses(beys);
  giroVisual.aplicar(beys, rodada.mundo.corpos, vfx.tRender); extra.quadro(real, rodada, ctx, beys, vfx.nucleo.tickRender); /* claude---(leva-lancador-cenario) */ // claude---(giro-visual)
  rodada.mundo.corpos.forEach((c, lado) => {
    const m = marcadores[lado]!;
    m.visible = depuracao.ligado && c.contato !== null && vfx.nucleo.poses.ultimo <= vfx.nucleo.tickRender; // claude---(debug-c) ponto verde só no C
    if (c.contato) m.position.set(c.contato.ponto.x, c.contato.ponto.y, c.contato.ponto.z);
  });
  depuracao.quadro(vfx.nucleo.tickRender, beys, rodada.mundo.corpos); // claude---(debug-c)
  vfx.rastros.forEach((r) => { r.linha.visible = depuracao.ligado; }); // claude---(debug-c) rastro da trajetória só no C
  // claude---(batalha-lab) a primeira linha do HUD diz o estádio; claude---(replay-visao) no replay, a conferência
  ui.quadro((sessao ? sessao.texto(rodada) : `${estadio.rotulo} · E troca o estádio`) + '\n' + textoHud(rodada, regras, { pausado, lento, indices, total: ids.length, vfx: vfx.rotulo(), visual: modo, modos: sessao ? undefined : modos4d.nomes(dadosAtuais, idsDaRodada()) }) + painel.linhaHud() + sfx.linhaHud() + canal.linhaHud() + impacto.linhaHud(), pausado, lento, vfx.lookNome); // claude---(vfx-gemini-b) claude---(selecao-hud) o texto de antes vai para trás do H claude---(sfx-gemini) claude---(janela-arcade) claude---(sistema-4d) modos
  mostrarAviso(rodada, metal.vencedorLiberado && impacto.fimLiberado, ui.daSerie()); // claude---(fim-epico) a faixa espera o fim passar na tela; // claude---(batalha-serie-relogio) // claude---(vfx-astra) // claude---(pos-rodada) vitória registrada sem congelar
  impacto.quadro(real, rodada, parado); // claude---(impacto-arena) câmera (viva ou fixa) e controles.update; nos looks antigos, o tremor de antes
  metal.quadro(real, rodada, parado); // claude---(vfx-astra)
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
    // claude---(vfx-desempenho) a 1ª rodada espera os shaders da cena e os dois glb dela: sem trava de compilação no começo
    return Promise.all([aquecida, ...(s ? s.replay.beys : idsDaRodada()).map((id) => modelos.carregar(id))]);
  })
  .then(() => lancar(true)) // claude---(visao-glb) a primeira rodada usa a semente de partida (aleatória ou ?semente=N)
  .then(() => ui.iniciar()) // claude---(selecao-hud) sem ?a=&b=, abre a seleção
  // claude---(vfx-desempenho) e aquece de novo com os dois beys já na cena (este .then roda depois dos que põem os glb):
  // juntos, o passe de transmissão de um desenha o outro e pede variantes que nenhum gera sozinho (362 ms medidos no 1º quadro)
  .then(() => vfx.aquecer())
  .then(() => requestAnimationFrame(quadro))
  .catch((e: unknown) => { hud.textContent = `replay: ${e instanceof Error ? e.message : String(e)}`; });
