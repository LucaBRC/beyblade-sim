// claude---(estadio-arena)
// Capturas da batalha no estádio arena (Pegasus × L-Drago, modelos glb) num Edge headless próprio (perfil e porta
// só desta ferramenta: não fecha nenhum outro Edge). Suba antes: npx vite --port 5191 --strictPort
// uso: node src/tools/diag/arena-capturas.ts [--saida D:/beyblade/acervo/mockups-arte/estadio-arena] [--semente 3]
import { spawn, execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const arg = (nome: string, padrao: string): string => {
  const i = process.argv.indexOf(`--${nome}`); return i >= 0 ? (process.argv[i + 1] ?? padrao) : padrao;
};
const saida = arg('saida', 'D:/beyblade/acervo/mockups-arte/estadio-arena');
const semente = arg('semente', '3');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PORTA = 9361, W = 1600, H = 900;
mkdirSync(saida, { recursive: true });
const dormir = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

const proc = spawn(EDGE, ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${PORTA}`, '--remote-allow-origins=*', '--use-angle=d3d11',
  '--enable-gpu', '--ignore-gpu-blocklist', `--window-size=${W},${H}`, '--user-data-dir=D:/beyblade/tmp/edge-estadio-arena', 'about:blank'],
  { stdio: 'ignore' });
const fechar = (): void => { try { execSync(`taskkill /F /T /PID ${proc.pid}`, { stdio: 'ignore' }); } catch { /* já saiu */ } };

try {
  let url = '';
  for (let i = 0; i < 40 && !url; i++) {
    await dormir(500);
    try {
      const alvos = await (await fetch(`http://127.0.0.1:${PORTA}/json/list`)).json() as { type: string; webSocketDebuggerUrl: string }[];
      url = alvos.find((a) => a.type === 'page')?.webSocketDebuggerUrl ?? '';
    } catch { /* subindo */ }
  }
  if (!url) throw new Error('o Edge não abriu a porta de depuração');
  const ws = new WebSocket(url);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  const pend = new Map<number, (d: unknown) => void>(), erros: string[] = [];
  let id = 0;
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(String(m.data)) as {
      id?: number; method?: string; params?: { type?: string; args?: { value?: unknown }[]; exceptionDetails?: { exception?: { description?: string } } }
    };
    if (d.id && pend.has(d.id)) { pend.get(d.id)?.(d); pend.delete(d.id); }
    if (d.method === 'Runtime.consoleAPICalled' && d.params?.type === 'error') erros.push(
      (d.params.args ?? []).map((a) => String(a.value)).join(' ').slice(0, 300)
    );
    if (d.method === 'Runtime.exceptionThrown') erros.push(`exceção: ${d.params?.exceptionDetails?.exception?.description ?? '?'}`.slice(0, 400));
  });
  const cdp = (method: string, params: object = {}): Promise<unknown> =>
    new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const foto = async (nome: string): Promise<void> => {
    const r = await cdp('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: W, height: H, scale: 1 } }) as { result: { data: string } };
    writeFileSync(`${saida}/${nome}.png`, Buffer.from(r.result.data, 'base64'));
    console.log(`${saida}/${nome}.png`);
  };
  await cdp('Page.enable'); await cdp('Runtime.enable');
  await cdp('Page.navigate', { url: `http://localhost:5191/src/tools/visao/?estadio=arena&a=storm-pegasus-105rf&b=meteo-l-drago-lw105lf&semente=${semente}` });
  // espera o HUD sair de "carregando…" (o vite compila data/ na primeira vez), teto de 120 s
  const hud = async (): Promise<string> => (
    (
      await cdp('Runtime.evaluate', { expression: "document.getElementById('hud')?.textContent ?? ''", returnByValue: true })
    ) as { result?: { result?: { value?: string } } }
  ).result?.result?.value ?? '';
  for (let i = 0; i < 240 && (await hud()).includes('carregando'); i++) await dormir(500);
  for (const [t, nome] of [[2500, 'arena-1-lancamento'], [2500, 'arena-2-batalha'], [2500, 'arena-3-batalha']] as const) {
    await dormir(t);
    await foto(nome);
  }
  if (erros.length) console.log('erros da página:\n' + erros.join('\n'));
  ws.close();
} finally {
  fechar();
}
process.exit(0);
