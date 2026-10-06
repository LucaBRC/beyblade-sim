// claude---(vfx-opus)
// Edge headless com a GPU de verdade, falado por CDP (o Chromium do Playwright falha nesta máquina). Abre o navegador,
// navega, espera uma condição, avalia JS e tira print. Mesma ligação do quadros/quadros.ts, com o Edge.

import { execSync, spawn } from 'node:child_process';

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

export interface Navegador {
  avaliar(expr: string): Promise<unknown>;
  cdp(method: string, params?: object): Promise<unknown>;
  ir(url: string, pronto: string, tetoS?: number): Promise<void>;
  print(arquivo: string, w: number, h: number): Promise<void>;
  fechar(): void;
  /** mensagens do console da página (erros e avisos) */
  readonly console: string[];
}

// claude---(impacto-arena) `perfil`: outra ferramenta usa outro perfil e só fecha o Edge headless DELE (o filtro é o nome da pasta)
export async function abrirEdge(tela: string, porta = 9351, extras: readonly string[] = [], perfil = 'D:/beyblade/tmp/edge-vfx'): Promise<Navegador> {
  const nome = perfil.split('/').pop() ?? 'edge-vfx';
  try {
    execSync(
      `powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \\"Name='msedge.exe'\\" | ? { $_.CommandLine -like '*${
        nome
      }*' } | % { Stop-Process -Id $_.ProcessId -Force }"`,
      { stdio: 'ignore' }
    );
  } catch { /* nenhum */ }
  const proc = spawn(EDGE, ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${porta}`, '--remote-allow-origins=*',
    '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', `--window-size=${tela}`, `--user-data-dir=${perfil}`, ...extras, 'about:blank'],
    { stdio: 'ignore' });
  const dormir = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
  let ws: WebSocket | undefined, aberto: Promise<unknown> = Promise.resolve();
  for (let i = 0; i < 40 && !ws; i++) {
    await dormir(500);
    try {
      const alvos = await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json() as { type: string; webSocketDebuggerUrl: string }[];
      const pag = alvos.find((a) => a.type === 'page');
      if (pag) { const s = new WebSocket(pag.webSocketDebuggerUrl); aberto = new Promise((r) => s.addEventListener('open', r, { once: true })); ws = s; }
    } catch { /* subindo */ }
  }
  if (!ws) { proc.kill(); throw new Error('o Edge não abriu a porta de depuração'); }
  await aberto;
  const sock = ws, pend = new Map<number, (d: unknown) => void>(), consoleMsgs: string[] = [];
  let id = 0;
  sock.addEventListener('message', (m) => {
    const d = JSON.parse(String(m.data)) as {
      id?: number; method?: string;
      params?: { type?: string; args?: { value?: unknown; description?: string }[]; exceptionDetails?: { exception?: { description?: string } } }
    };
    if (d.id && pend.has(d.id)) { pend.get(d.id)?.(d); pend.delete(d.id); }
    if (d.method === 'Runtime.consoleAPICalled' && (d.params?.type === 'error' || d.params?.type === 'warning'))
      consoleMsgs.push(`${d.params.type}: ${(d.params.args ?? []).map((a) => String(a.value ?? a.description)).join(' ')}`.slice(0, 400));
    if (d.method === 'Runtime.exceptionThrown') consoleMsgs.push(`exceção: ${d.params?.exceptionDetails?.exception?.description ?? '?'}`.slice(0, 600));
  });
  const cdp = (method: string, params: object = {}): Promise<unknown> =>
    new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })); });
  const avaliar = async (expr: string): Promise<unknown> => {
    const r = await cdp(
      'Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }
    ) as { result?: { result?: { value?: unknown }; exceptionDetails?: unknown } };
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
    return r.result?.result?.value;
  };
  await cdp('Page.enable'); await cdp('Runtime.enable');
  await cdp('Network.enable'); await cdp('Network.setCacheDisabled', { cacheDisabled: true }); // o vite reotimiza as deps e o cache guarda o hash velho
  return {
    avaliar, cdp, console: consoleMsgs,
    async ir(url, pronto, tetoS = 60) {
      await cdp('Page.navigate', { url });
      for (let i = 0; i < tetoS * 4; i++) {
        await dormir(250);
        try { if (await avaliar(pronto) === true) return; } catch { /* a página ainda carregando */ }
      }
      throw new Error(`não ficou pronto em ${tetoS} s: ${url}\n${consoleMsgs.join('\n')}`);
    },
    async print(arquivo, w, h) {
      const r = await cdp(
        'Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: w, height: h, scale: 1 }, captureBeyondViewport: true }
      ) as { result: { data: string } };
      const { writeFileSync } = await import('node:fs');
      writeFileSync(arquivo, Buffer.from(r.result.data, 'base64'));
    },
    fechar() { sock.close(); try { execSync(`taskkill /F /T /PID ${proc.pid}`, { stdio: 'ignore' }); } catch { /* saiu */ } },
  };
}
