// claude---(electron)
const { app, BrowserWindow, Menu, protocol, session, dialog } = require('electron');
const { mkdirSync, appendFileSync } = require('node:fs');
const { join } = require('node:path');
const { ORIGEM, paginaPermitida, requisicaoPermitida } = require('./politica.cjs');
const { criarResposta } = require('./protocolo.cjs');

const SAIDA = 'D:/beyblade/app';
mkdirSync(join(SAIDA, 'dados'), { recursive: true });
app.setPath('userData', join(SAIDA, 'dados'));
app.setPath('sessionData', join(SAIDA, 'dados'));
app.setPath('crashDumps', join(SAIDA, 'dados/crashes'));
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-domain-reliability');
app.commandLine.appendSwitch('disable-features', 'MediaRouter,OptimizationHints,AutofillServerCommunication');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: {
  standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true,
} }]);

const prova = process.argv.includes('--prova');
const mensagens = [];
const janelas = new Set(); // mantém BrowserWindow viva até o fechamento explícito.
function registrar(texto) {
  mensagens.push(texto);
  console.log(texto);
  if (prova) appendFileSync(join(SAIDA, 'prova-console.log'), texto + '\n');
}
const preferencias = { contextIsolation: true, nodeIntegration: false, sandbox: true,
  webSecurity: true, backgroundThrottling: false, spellcheck: false };

function proteger(janela) {
  janelas.add(janela);
  const id = janela.id;
  janela.on('closed', () => { janelas.delete(janela); registrar(`JANELA ${id} fechada`); });
  const conteudo = janela.webContents;
  conteudo.on('did-fail-load', (_evento, codigo, descricao, url) => registrar(`FALHA carga ${codigo} ${descricao}: ${url}`));
  conteudo.setWebRTCIPHandlingPolicy('disable_non_proxied_udp');
  conteudo.on('console-message', (evento) => registrar(`CONSOLE ${evento.level}: ${evento.message}`));
  conteudo.on('render-process-gone', (_e, detalhes) => registrar(`ERRO renderer: ${detalhes.reason}`));
  conteudo.on('will-frame-navigate', (evento) => { if (!paginaPermitida(evento.url)) evento.preventDefault(); });
  conteudo.on('will-redirect', (evento, url) => { if (!paginaPermitida(url)) evento.preventDefault(); });
  conteudo.on('will-attach-webview', (evento) => evento.preventDefault());
  conteudo.setWindowOpenHandler(({ url }) => {
    if (!paginaPermitida(url)) return { action: 'deny' };
    return { action: 'allow', createWindow: (opcoes) => {
      const filha = new BrowserWindow({ ...opcoes, width: 1100, height: 780,
        autoHideMenuBar: true, webPreferences: preferencias });
      proteger(filha);
      return filha.webContents;
    } };
  });
}

function criarJanela(caminho = '/src/tools/visao/', mostrar = true) {
  const janela = new BrowserWindow({ width: 1280, height: 850, show: mostrar,
    backgroundColor: '#15171c', autoHideMenuBar: true, webPreferences: preferencias });
  proteger(janela);
  return { janela, carregada: janela.loadURL(`${ORIGEM}${caminho}`) };
}

async function iniciar() {
  const sessao = session.defaultSession;
  // Além da CSP, cancela toda rede (inclusive localhost, WebSocket e navegação remota).
  sessao.webRequest.onBeforeRequest((detalhes, responder) => {
    const permitida = requisicaoPermitida(detalhes.url);
    if (!permitida) registrar(`BLOQUEADO ${detalhes.url}`);
    responder({ cancel: !permitida });
  });
  sessao.setPermissionRequestHandler((_conteudo, _permissao, responder) => responder(false));
  sessao.setPermissionCheckHandler(() => false);
  sessao.on('will-download', (evento) => evento.preventDefault());
  protocol.handle('app', criarResposta(join(app.getAppPath(), 'dist'), registrar, join(SAIDA, 'dados', 'ajustes-salvos.json'), join(SAIDA, 'dados', 'combos-salvos.json'), join(SAIDA, 'replays')) /* claude---(salvar-exe) claude---(oficina-tela) combos da Oficina claude---(replay-tela) F9 salva a rodada */);
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: 'Simulador', submenu: [
    { label: 'Batalha', click: () => criarJanela() },
    { label: 'Determinismo', click: () => criarJanela('/src/tools/determinismo/') },
    ...(process.argv.includes('--desenvolvimento') ? [{ role: 'toggleDevTools' }] : []),
    { type: 'separator' }, { role: 'quit', label: 'Sair' },
  ] }]));
  // claude---(electron) na prova, o par vai na URL: sem ele abre a seleção e a batalha fica no tick 0
  const { janela, carregada } = criarJanela(prova ? '/src/tools/visao/?a=storm-pegasus-105rf&b=meteo-l-drago-lw105lf' : undefined);
  await carregada;
  // claude---(electron) o launcher portátil pode herdar SW_HIDE: apresenta a janela explicitamente.
  janela.show();
  janela.moveTop();
  janela.focus();
  registrar(`JANELA pronta: visível=${janela.isVisible()} minimizada=${janela.isMinimized()} foco=${janela.isFocused()}`);
  if (prova) {
    const { verificar, diagnosticar } = require('./prova.cjs');
    const testar = process.argv.includes('--sonda') && !app.isPackaged ? diagnosticar : verificar;
    await testar({ janela, criarJanela, mensagens, registrar, saida: SAIDA });
    app.exit(0);
  }
}

app.on('window-all-closed', () => { registrar('Todas as janelas fechadas'); app.quit(); });
app.whenReady().then(iniciar).catch((erro) => {
  registrar(`ERRO ${erro.stack ?? erro}`);
  if (!prova) dialog.showErrorBox('Beyblade: falha ao abrir', String(erro));
  app.exit(1);
});
if (prova) setTimeout(() => { registrar('ERRO prova excedeu 5 minutos'); app.exit(1); }, 300_000).unref();
