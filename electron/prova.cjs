// claude---(electron)
const { BrowserWindow } = require('electron');
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { isDeepStrictEqual } = require('node:util');
const sondas = require('./sondas.cjs');

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
function exigir(condicao, mensagem) { if (!condicao) throw new Error(mensagem); }
async function aguardar(conteudo, codigo, pronto, limite = 30_000) {
  const inicio = Date.now();
  let ultimo;
  while (Date.now() - inicio < limite) {
    const resultado = await conteudo.executeJavaScript(codigo);
    ultimo = resultado;
    if (pronto(resultado)) return resultado;
    await esperar(200);
  }
  throw new Error(`Tempo esgotado aguardando o renderer: ${JSON.stringify(ultimo)}`);
}

async function verificar({ janela, criarJanela, mensagens, registrar, saida }) {
  const conteudo = janela.webContents;
  // Chromium não publica ResourceTiming para app://; o handler registra cada GLB servido.
  const antes = await aguardar(conteudo, sondas.batalha, (r) => r.tick > 0 && r.canvas &&
    mensagens.filter((m) => m.startsWith('RECURSO /modelos/')).length >= 2);
  const depois = await aguardar(conteudo, sondas.batalha, (r) => r.tick > antes.tick);
  depois.modelos = mensagens.filter((m) => m.startsWith('RECURSO /modelos/'));
  exigir(depois.require === 'undefined' && depois.process === 'undefined', 'Node exposto ao renderer');
  const preferencias = conteudo.getLastWebPreferences();
  exigir(preferencias.contextIsolation && !preferencias.nodeIntegration && preferencias.sandbox, 'Janela sem isolamento');
  conteudo.sendInputEvent({ type: 'keyDown', keyCode: 'Space' });
  conteudo.sendInputEvent({ type: 'keyUp', keyCode: 'Space' });
  await esperar(1000); // deixa a carga assíncrona de texturas terminar antes da captura.
  // claude---(electron) distingue a captura do executável da captura de desenvolvimento.
  const captura = require('electron').app.isPackaged ? 'prova-exe.png' : 'prova.png';
  writeFileSync(join(saida, captura), (await conteudo.capturePage()).toPNG());
  registrar(`BATALHA OK: tick ${antes.tick} → ${depois.tick}; ${depois.modelos.length} GLB carregados; canvas presente.`);
  const sons = await conteudo.executeJavaScript(sondas.sons, true);
  exigir(sons > 0, 'Nenhum som decodificado');
  registrar(`SONS OK: ${sons} WAV carregados e decodificados no Chromium.`);

  // A tecla J percorre o window.open real, com o mesmo handler usado pelo dono.
  conteudo.sendInputEvent({ type: 'keyDown', keyCode: 'J' });
  conteudo.sendInputEvent({ type: 'keyUp', keyCode: 'J' });
  const inicio = Date.now();
  let arcade;
  while (!arcade && Date.now() - inicio < 8000) {
    arcade = BrowserWindow.getAllWindows().find((j) => j !== janela && j.webContents.getURL().includes('/painel-arcade/'));
    await esperar(100);
  }
  exigir(arcade, 'J não abriu a BrowserWindow arcade');
  await aguardar(arcade.webContents, `document.getElementById('conexao')?.textContent ?? ''`, (r) => r.includes('batalha conectada'));
  const estado = await arcade.webContents.executeJavaScript(sondas.canal);
  exigir(estado.fisicaPuraNaRodada, 'O arcade não alterou a batalha');
  const prefArcade = arcade.webContents.getLastWebPreferences();
  exigir(prefArcade.contextIsolation && !prefArcade.nodeIntegration && prefArcade.sandbox, 'Arcade sem isolamento');
  registrar('ARCADE OK: J abriu BrowserWindow isolada; BroadcastChannel recebeu estado e alterou a rodada.');
  const seguranca = await conteudo.executeJavaScript(sondas.seguranca);
  // claude---(salvar-exe)
  exigir(seguranca.redeBloqueada && seguranca.janelaRemotaBloqueada && seguranca.salvarStatus === 422 && !seguranca.salvar.ok && seguranca.salvosStatus === 200,
    'Rede, janela remota ou Salvar não foram bloqueados');
  registrar('SEGURANÇA OK: rede e window.open remoto recusados; Salvar recusa valor inválido (422) sem gravar e a leitura dos salvos responde 200.');
  // claude---(electron) aguarda o fechamento nativo antes de criar outro renderer da mesma origem.
  await new Promise((resolver) => { arcade.once('closed', resolver); arcade.close(); });

  const determinismo = criarJanela('/src/tools/determinismo/');
  await determinismo.carregada;
  const navegador = await aguardar(determinismo.janela.webContents, sondas.hashes, (r) => r.pronto === '1', 240_000);
  exigir(navegador.veredito === 'ok', `Página de determinismo: ${navegador.veredito}`);
  const node = JSON.parse(readFileSync(join(saida, 'hashes-node.json'), 'utf8'));
  exigir(isDeepStrictEqual(navegador.replays, node.replays), 'Hashes do Electron diferem dos hashes calculados no Node');
  for (const [nome, hashes] of Object.entries(navegador.replays)) {
    const ultimo = hashes.at(-1);
    registrar(`DETERMINISMO OK ${nome}: ${hashes.length} hashes idênticos; tick ${ultimo.tick} hash ${ultimo.hash}`);
  }
  const erros = mensagens.filter((m) => /indisponível|Couldn't load texture|SFX:|FALTA |ERRO renderer|dados com erro|DIVERGIU/.test(m));
  exigir(erros.length === 0, erros.join('\n'));
  writeFileSync(join(saida, 'prova.json'), JSON.stringify({ ok: true, empacotado: require('electron').app.isPackaged,
    versoes: process.versions, batalha: { antes, depois }, sons, estadoArcade: estado, seguranca,
    determinismo: navegador, node, mensagens }, null, 2));
  registrar('PROVA OK: screenshot e relatório gravados; fechando o app.');
}

async function diagnosticar({ janela, criarJanela, registrar, saida }) {
  await esperar(3000);
  registrar(`SONDA ${JSON.stringify(await janela.webContents.executeJavaScript(sondas.batalha))}`);
  writeFileSync(join(saida, 'diagnostico.png'), (await janela.webContents.capturePage()).toPNG());
  if (process.argv.includes('--determinismo')) {
    registrar(`JANELAS antes: ${BrowserWindow.getAllWindows().map((j) => j.id).join(',')}`);
    const teste = criarJanela('/src/tools/determinismo/');
    await teste.carregada;
    const resultado = await aguardar(teste.janela.webContents, sondas.hashes, (r) => r.pronto === '1', 240_000);
    registrar(`SONDA DETERMINISMO: ${resultado.veredito}; ${Object.keys(resultado.replays).length} replays`);
  }
}

module.exports = { verificar, diagnosticar };
