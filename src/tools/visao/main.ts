// claude---(visao-batalha)
// Visão de batalha: dois beys no estádio, com rastro, contato da ponta, choques, VFX, som e HUD do placar.
// Teclas e parâmetros de URL: src/tools/visao/LEIA-ME.md. claude---(main-enxuto) o palco saiu para palco-batalha.ts
import * as THREE from 'three';
import { carregarDadosNavegador } from '../../content/dados-navegador.ts';
import type { Dados } from '../../content/carregar.ts';
import { novaRodada, type Rodada } from './batalha.ts';
import { descartarEstadio, montarEstadio, type EstadioVisao, type ModoEstadio } from './estadio-visao.ts'; // claude---(batalha-lab)
import { idsDosEstadios, proximoEstadio, estadioDaUrl } from './ciclo-estadio.ts'; // claude---(arenas-codex) claude---(integra-assets)
import { passoAPasso, type SessaoReplay } from './replay-visao.ts'; // claude---(replay-visao)
import { iniciarVisao } from './iniciar-visao.ts'; // claude---(a1-colunas)
import { montarPainel, valoresDaUrl } from './lab/painel.ts';
import { textoHud } from './hud.ts';
import { mostrarAviso } from './aviso-resultado.ts'; // claude---(pos-rodada)
import { BeyVisual, Modelos, modelosDosLados, type ModoVisual } from './modelos-batalha.ts'; // claude---(visao-glb) claude---(modos-malhas)
import { Ciclo } from './vfx/ciclo.ts'; // claude---(vfx)
import { limiaresDe } from './vfx/niveis.ts';
// claude---(leva-efeitos-sons) as opções dos efeitos e dos sons do 3DS // claude---(sfx-gemini) N mudo · - e = volume; sons em public/sfx (npm run sfx); começa
// no 1º clique ou tecla
import { lerOpcoes3ds } from './opcoes-3ds.ts'; import { lerBancoSom } from './sfx/banco-estado.ts'; // claude---(sfx-bonitos)
import { Painel } from './painel.ts'; // claude---(painel)
import { dadosComSalvos } from '../painel/cliente-salvar.ts'; // claude---(salvar-exe)
import { GiroVisual } from './giro-visual.ts'; // claude---(giro-visual)
import { montarPalco } from './palco-batalha.ts'; // claude---(main-enxuto)
import { montarEfeitos } from './efeitos-visao.ts'; // claude---(a1-colunas)
// claude---(leva-lancador-cenario) claude---(tela-lancamento) a barra de força antes do lançamento
import { TelaLancamento } from './lancamento/tela-lancamento.ts'; import { CenaExtra } from './cena-extra.ts';
import { AjusteDoDono } from './selecao/ajuste.ts'; // claude---(painel-j)
import { CanalArcade, type GolpesLigados } from './canal-arcade.ts'; // claude---(janela-arcade) claude---(painel-b)
import { ModosDaBatalha } from './modos-visao.ts'; // claude---(sistema-4d) K / Shift+K ciclam o modo (4D, dual-spin) do vermelho / azul
import { InterfaceBatalha } from './interface-batalha.ts'; import { instalarSalvarRodada } from './salvar-rodada.ts'; // claude---(replay-tela) F9
const CORES = [0xe0504a, 0x5a8dee] as const;
// claude---(salvar-exe) no app, os ajustes salvos valem por cima do tuning empacotado
const dados = await dadosComSalvos(carregarDadosNavegador(), location.search);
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
const palco = montarPalco(); // claude---(main-enxuto)
const { renderer, cena, camera } = palco; // claude---(a1-colunas)
const modelos = new Modelos(renderer); // claude---(visao-glb) ambiente só nos materiais do glb
// claude---(batalha-lab) câmera na proporção do raio de saída (no BB-10 dá os 0,42 m de antes)
// claude---(pos-rodada) abre para a mesa
const enquadrar = (): void => { const k = estadio.ctx.mesa ? 2.9 : 2.27; camera.position.set(0, k * estadio.raio, k * estadio.raio); };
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
if (!dados.vfx) throw new Error('data/vfx/impactos.ts não carregou: ' + dados.erros.join('; ')); // claude---(a1-colunas)
const { quadroDepuracao, depuracao, vfx, impacto, metal, sfx, aquecida, escolherPaleta, avisar } = montarEfeitos({
  palco, dados, cores: CORES, modelos, painel, raio: () => estadio.raio, enquadrar, bloqueado: () => ui.bloqueia // claude---(a1-colunas)
});
const ciclo = new Ciclo();
const indices: [number, number] = [0, Math.min(1, ids.length - 1)];
// claude---(integra-modelos) ?beys=a,b escolhe o par da primeira rodada (capturas); id que não existe fica no padrão
(busca.get('beys') ?? '').split(',').slice(0, 2).forEach((id, lado) => { const i = ids.indexOf(id); if (i >= 0) indices[lado] = i; });
// claude---(sistema-4d) claude---(painel-j) ajustes: ATK/DEF/STA do dono (seleção), lembrado por bey; vale em todo lançamento
const modos4d = new ModosDaBatalha(), ajustes = new AjusteDoDono(() => dadosAtuais) /* claude---(atributos-v3) */;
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
// claude---(janela-arcade) J abre a janela // claude---(painel-b) o painel F
const canal = new CanalArcade(
  { painel, ids, indices, lancar, semente: () => semente, replay: () => sessao !== null, golpes: (): GolpesLigados => ui.golpes() }, dados
);
// claude---(selecao-hud) troca de estádio da tecla E e da seleção (sem lançar)
const irParaEstadio = (id: string): void => { modoEstadio = id; remontarEstadio(dadosAtuais); enquadrar(); mostrarPainelLab(); };
const ui = new InterfaceBatalha({ get dados() { return dadosAtuais; } /* claude---(atributos-v3) */, ids, indices, modos: modos4d,
  limiares: limiaresDe(dados.vfx), hudTexto: hud, estadioAtual: () => modoEstadio, rotuloEstadio: () => estadio.rotulo,
  // claude---(vfx-gemini-a) claude---(oficina-tela) // claude---(selecao-hud) claude---(preset-realista) o preset no HUD claude---(selecao-c) valorDe
  segura: (): boolean => !impacto.fimLiberado, escolherPaleta, // claude---(ux-efeitos)
  metal: () => ({ ativo: metal.ativo, tick: vfx.nucleo.tickRender, vencedor: metal.vencedorLiberado, estado: vfx.ponte.motor.golpesMetal.estado }),
  irParaEstadio, lancar, replay: () => sessao !== null, digitando: (e) => painel.digitando(e), preset: () => canal.rotulo(), ajuste: ajustes,
  lookAtual: () => vfx.lookAtual().nome, oficinaLigada: () => (painel.valorDe('arcade.oficina.ligado') ?? 0) >= 0.5, valorDe: (k) => painel.valorDe(k),
  serieLigada: () => (painel.valorDe('arcade.partida.serie') ?? 0) >= 0.5 /* claude---(batalha-serie-relogio) */ }, busca);
// claude---(leva-lancador-cenario) o lançador 3D e o cenário (opções arcade.lancador3d.ligado e arcade.cenario.escolha) claude---(replay-tela) F9 salva a
// rodada // claude---(tela-lancamento) só com arcade.lancador.ligado
const tela = new TelaLancamento({ digitando: (e) => painel.digitando(e), bloqueado: () => ui.bloqueia, pausado: () => pausado });
instalarSalvarRodada({ rodada: () => (sessao ? undefined : rodada), digitando: (e) => painel.digitando(e) });
const extra = new CenaExtra({ cena, modelos, valor: (k) => painel.valorDe(k), raio: () => estadio.raio });
function lancar(repetir = false): void {
  if (sessao) { rodada = sessao.nova(); ctx = sessao.ctx; } // claude---(replay-visao) o replay recomeça do zero, com os dados de data/
  else {
    // claude---(painel) valor mexido no painel vale daqui: recompila o content (contexto e malha do estádio) antes de lançar
    painel.aplicar(remontarEstadio); // claude---(batalha-lab)
    if (!repetir) semente = sementeNova();
    // claude---(golpes-no-jogo) painel F; claude---(controles-manuais) a CPU do 2P; claude---(janela-arcade) física pura; claude---(sistema-4d) modo do lado
    rodada = novaRodada(
      ctx, ...idsDaRodada(), semente, canal.arcade(), modos4d.para(idsDaRodada()), ajustes.atual(), ui.cpu(), ui.cpuExplicita(), canal.golpes()
    );
  }
  const nomes = sessao ? sessao.replay.beys : [ids[indices[0]], ids[indices[1]]]; // claude---(replay-visao)
  for (const b of beys) cena.remove(b);
  const g = modelosDosLados(dadosAtuais, nomes, sessao ? sessao.replay.modos : modos4d.para(idsDaRodada())); // claude---(modos-malhas) o glb do modo
  visuais = rodada.specs.map((spec, lado) => new BeyVisual(spec, nomes[lado] as string, CORES[lado] as number, modelos, modo, g[lado])); // claude---(visao-glb)
  beys = visuais.map((v) => v.raiz);
  cena.add(...beys);
  depuracao.limpar(); // claude---(debug-c)
  // claude---(vfx) claude---(leva-efeitos-sons) efeitos e sons do 3DS: valem a partir desta rodada
  ciclo.reiniciar(); lerOpcoes3ds((k) => painel.valorDe(k), busca); lerBancoSom((k) => painel.valorDe(k), busca); // claude---(sfx-bonitos)
  vfx.novaRodada(rodada, ctx);
  sfx.novaRodada(rodada); // claude---(sfx-gemini)
  canal.avisar(); // claude---(janela-arcade) par, semente e valores para a janela
  ui.aoLancar(rodada, nomes as [string, string]); // claude---(selecao-hud)
  // claude---(leva-lancador-cenario) claude---(tela-lancamento) a rodada espera o toque na barra
  tela.aoLancar(rodada, ctx, canal.arcade(), idsDaRodada(), ui.cpu(), sessao === null); extra.aoLancar(rodada, ctx, beys);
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
  // claude---(sistema-4d) claude---(modos-ui) o K avisa no canto qual modo entrou (a mesma caixa do V)
  else if (e.code === 'KeyK' && !sessao) { const lado = e.shiftKey ? 1 : 0; if (modos4d.trocar(lado, dadosAtuais, idsDaRodada()[lado], avisar)) lancar(true); }
  // claude---(batalha-lab) claude---(replay-visao) E e números não valem no replay claude---(selecao-hud) irParaEstadio
  else if (e.code === 'KeyE' && !sessao) { irParaEstadio(proximoEstadio(modoEstadio, idsDosEstadios(dadosAtuais))); lancar(true); }
  // claude---(sem-troca-numeros) os números não trocam mais de bey na batalha (pedido do dono, 04-10-2026): a troca é pela seleção (S)
  else sfx.tecla(e.code); // claude---(sfx-gemini)
});

// claude---(vfx) o laço de quadro: ciclo (alimenta o sim) → VFX → poses pelo tempo do render → desenho
let anterior = performance.now();
function quadro(agora: number): void {
  const real = Math.min(0.05, (agora - anterior) / 1000);
  // claude---(vfx-astra) claude---(tela-lancamento) parado: a rodada espera o toque na barra
  anterior = agora; metal.antes(); tela.quadro(real); const parado = pausado || ui.bloqueia || tela.aguardando;
  // claude---(replay-visao) o replay anda até o último tick; claude---(arcade-feel) velocidade do jogo (o replay não tem: 1)
  (sessao ?? ciclo).quadro(real, (lento ? 0.1 : 1) * (rodada.velocidade ?? 1), parado, rodada, ctx, vfx.nucleo);
  vfx.aposCiclo(real, parado); // claude---(vfx-astra)
  sfx.quadro(rodada, parado, vfx.tRender); // claude---(sfx-gemini) claude---(selecao-hud) mudo com a seleção na frente
  vfx.aplicarPoses(beys);
  // claude---(leva-lancador-cenario) claude---(giro-visual)
  giroVisual.aplicar(beys, rodada.mundo.corpos, vfx.tRender); extra.quadro(real, rodada, ctx, beys, vfx.nucleo.tickRender);
  quadroDepuracao(rodada, beys); // claude---(a1-colunas) ponto verde, marcas e rastro só no C (efeitos-visao.ts)
  // claude---(batalha-lab) a primeira linha do HUD diz o estádio; claude---(replay-visao) no replay, a conferência
  // claude---(vfx-gemini-b) claude---(selecao-hud) o texto de antes vai para trás do H claude---(sfx-gemini) claude---(janela-arcade) claude---(sistema-4d)
  // modos
  ui.quadro(
    (sessao ? sessao.texto(rodada) : `${estadio.rotulo} · E troca o estádio`) + '\n' + textoHud(
      rodada, regras,
      { pausado, lento, indices, total: ids.length, vfx: vfx.rotulo(), visual: modo, modos: sessao ? undefined : modos4d.nomes(dadosAtuais, idsDaRodada()) }
    ) + painel.linhaHud() + sfx.linhaHud() + canal.linhaHud() + impacto.linhaHud(),
    pausado, lento, vfx.lookNome
  );
  // claude---(fim-epico) a faixa espera o fim passar na tela; // claude---(batalha-serie-relogio) // claude---(vfx-astra) // claude---(pos-rodada) vitória
  // registrada sem congelar
  mostrarAviso(rodada, metal.vencedorLiberado && impacto.fimLiberado, ui.daSerie());
  impacto.quadro(real, rodada, parado); // claude---(impacto-arena) câmera (viva ou fixa) e controles.update; nos looks antigos, o tremor de antes
  metal.quadro(real, rodada, parado); // claude---(vfx-astra)
  vfx.render();
  requestAnimationFrame(quadro);
}

// claude---(batalha-lab) sliders do lab: mudar recompila o estádio e relança com a mesma semente
montarPainel(painelLab, valoresLab, (v) => { valoresLab = v; remontarEstadio(dadosAtuais); lancar(true); });
mostrarPainelLab();
iniciarVisao({ // claude---(a1-colunas) ?replay=<nome>, o aquecimento e a 1ª rodada: iniciar-visao.ts
  nomeReplay: busca.get('replay'), dados, aquecida, modelos, idsDaRodada, definirSessao: (s) => { sessao = s; }, trocarEstadio, enquadrar,
  painelLab, lancar, ui, vfx, quadro, hud
});
