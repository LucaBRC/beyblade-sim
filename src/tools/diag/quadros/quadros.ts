// claude---(vfx-desempenho)
// Mede o tempo de quadro da tela de batalha (src/tools/visao) num Chromium headless com a GPU de verdade, via CDP.
// Uso: suba o vite (npx vite --port 5181 --strictPort) e rode
//   node src/tools/diag/quadros/quadros.ts [--porta-vite 5181] [--semente 5] [--seg 10] [--tela 1920x1080] [--frio]
//     [--passos "look1 alto:;look2 alto:KeyV;..."] [--patch arquivo.js] [--perfil saida.cpuprofile --passo-perfil N]
// Cada passo aperta as teclas (V look, Q qualidade), repete a rodada (Shift+R) e mede --seg segundos.
// --frio desliga o cache de shader em disco (cada execução compila tudo, como na 1ª vez do dono).
// --patch roda um JS na página antes das medidas (ex.: desligar um suspeito por monkey-patch, via import() do vite).
// O Chromium do Playwright precisa de --no-sandbox aqui: a sandbox dele não acessa o executável (acesso negado).
// Nunca aperta J (o BroadcastChannel do arcade mexe na aba do dono).

import { execSync, spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { INJETADO } from './pagina.ts';
import { comFila } from '../saida/fila-diag.ts';

const CHROME = 'C:/Users/Luca/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe';
const PORTA_CDP = 9341;
const arg = (nome: string, padrao: string): string => {
  const i = process.argv.indexOf(`--${nome}`);
  return i >= 0 ? (process.argv[i + 1] ?? padrao) : padrao;
};
const seg = Number(arg('seg', '10')), tela = arg('tela', '1920x1080').replace('x', ',');
const url = `http://localhost:${arg('porta-vite', '5181')}/src/tools/visao/?semente=${arg('semente', '5')}`;
const passos = arg('passos', 'look1 alto:;look2 alto:KeyV;look3 alto:KeyV;look3 medio:KeyQ;look3 baixo:KeyQ')
  .split(';').map((p) => { const [nome = '', teclas = ''] = p.split(':'); return { nome, teclas: teclas.split(',').filter(Boolean) }; });
const patch = arg('patch', '');
const perfil = arg('perfil', ''), passoPerfil = Number(arg('passo-perfil', '0')); // .cpuprofile de um passo (abre no DevTools)

let carimbo = execSync('git rev-parse --short HEAD').toString().trim();
if (execSync('git status --porcelain --untracked-files=no').toString().trim()) carimbo += '*';
const rotulo = arg('rotulo', ''); // ex.: "visao de bff0b6e" quando só src/tools/visao foi trocada para medir o antes

async function medir(): Promise<void> {
  try { // um Chromium de execução anterior ainda segurando o perfil impede a porta de abrir
    execSync(`powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \\"Name='chrome.exe'\\" | ? { $_.CommandLine -like '*chrome-prof*' } | % { Stop-Process -Id $_.ProcessId -Force }"`, { stdio: 'ignore' });
  } catch { /* nenhum */ }
  const proc = spawn(CHROME, ['--no-sandbox', '--headless=new', `--remote-debugging-port=${PORTA_CDP}`, '--remote-allow-origins=*',
    '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', `--window-size=${tela}`, '--autoplay-policy=no-user-gesture-required',
    '--user-data-dir=D:/beyblade/tmp/chrome-prof',
    ...(process.argv.includes('--frio') ? ['--disable-gpu-shader-disk-cache'] : []), 'about:blank'], { stdio: 'ignore' });
  const dormir = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

  let ws: WebSocket | undefined, aberto: Promise<unknown> = Promise.resolve();
  for (let i = 0; i < 40 && !ws; i++) {
    await dormir(500);
    try {
      const alvos = await (await fetch(`http://127.0.0.1:${PORTA_CDP}/json/list`)).json() as { type: string; webSocketDebuggerUrl: string }[];
      const pag = alvos.find((a) => a.type === 'page');
      if (pag) { // o listener do open nasce junto com o socket (registrar depois de um await perde o evento)
        const s = new WebSocket(pag.webSocketDebuggerUrl);
        aberto = new Promise((r) => s.addEventListener('open', r, { once: true }));
        ws = s;
      }
    } catch { /* o Chromium ainda está subindo */ }
  }
  if (!ws) { proc.kill(); throw new Error('o Chromium não abriu a porta de depuração'); }
  await aberto;
  const sock = ws;
  let id = 0;
  const pend = new Map<number, (d: unknown) => void>();
  sock.addEventListener('message', (m) => {
    const d = JSON.parse(String(m.data)) as { id?: number };
    if (d.id && pend.has(d.id)) { pend.get(d.id)?.(d); pend.delete(d.id); }
  });
  const cdp = (method: string, params: object = {}): Promise<unknown> =>
    new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })); });
  const avaliar = async (expr: string): Promise<unknown> => {
    const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }) as
      { result?: { result?: { value?: unknown }; exceptionDetails?: unknown } };
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
    return r.result?.result?.value;
  };

  try {
    await cdp('Page.enable');
    await cdp('Page.addScriptToEvaluateOnNewDocument', { source: INJETADO });
    const cedo = arg('patch-cedo', ''); // o patch roda já no início do documento (pega a carga e o 1º quadro)
    if (cedo) await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(async () => { ${readFileSync(cedo, 'utf8')}
})()` });
    const perfilar = async (): Promise<void> => {
      await cdp('Profiler.enable'); await cdp('Profiler.setSamplingInterval', { interval: 200 }); await cdp('Profiler.start');
    };
    if (perfil && passoPerfil === -1) await perfilar(); // -1: desde a navegação até o fim do 1º passo (a carga e o 1º quadro)
    await cdp('Page.navigate', { url });
    let pronto = false;
    for (let i = 0; i < 120 && !pronto; i++) { await dormir(500); pronto = await avaliar(`document.body.innerText.includes('rpm')`) === true; }
    if (!pronto) throw new Error('a tela de batalha não carregou em 60 s');
    const gpu = await avaliar(`(() => { const g = document.createElement('canvas').getContext('webgl2');
      return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL); })()`);
    console.log(
      `carimbo ${carimbo}${rotulo ? ` (${rotulo})` : ''} · ${url} · tela ${tela.replace(',', 'x')}${
        process.argv.includes('--frio') ? ' (frio)' : ''
      } · ${seg} s por passo\nGPU: ${String(gpu)}`
    );
    if (patch) console.log('patch:', await avaliar(`(async () => { ${readFileSync(patch, 'utf8')}\n; return 'ok'; })()`));
    const tecla = (code: string, shift: boolean): Promise<unknown> =>
      avaliar(`window.dispatchEvent(new KeyboardEvent('keydown', { code: '${code}', shiftKey: ${shift} })); true`);
    for (const [i, p] of passos.entries()) {
      if (perfil && i === passoPerfil) await perfilar();
      for (const t of p.teclas) await tecla(t, false);
      await tecla('KeyR', true);
      console.log(p.nome.padEnd(14), JSON.stringify(await avaliar(`window.__medir(${seg})`)));
    const c = await avaliar('(window.__compilas ?? []).splice(0)') as unknown[]; // compila.js
    if (c.length) console.log('  programas novos:', JSON.stringify(c));
      if (perfil && i === Math.max(0, passoPerfil)) writeFileSync(
        perfil, JSON.stringify((await cdp('Profiler.stop') as { result: { profile: unknown } }).result.profile)
      );
    }
  } finally {
    sock.close();
    try { execSync(`taskkill /F /T /PID ${proc.pid}`, { stdio: 'ignore' }); } catch { /* já saiu */ } // kill() deixa os filhos do Chromium vivos
  }
}

await comFila(`quadros ${process.argv.slice(2).join(' ')}`, medir); // a GPU e a CPU livres de outra medida pesada
process.exit(0);
