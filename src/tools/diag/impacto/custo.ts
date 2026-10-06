// claude---(impacto-arena)
// Custo de GPU do look de impacto na batalha DE VERDADE (Edge headless com a GPU, folhas/cdp.ts), 1920×1080, rAF real.
// Cronometra o Vfx.render (cena inteira) com EXT_disjoint_timer_query_webgl2, como quadros/gpu.js, e alterna as condições
// em blocos na mesma página: o clock da GPU varia mais entre rodadas que a diferença medida.
//   antigo = look 1 (o padrão de antes, câmera fixa) · impacto = o look novo (câmera viva mais perto, ondas, luzes)
//   impacto+I = o look novo com um impacto de teste (I, forte e fortíssimo) a cada 0,25 s: ondas e poças sempre vivas
// Suba antes o vite (npx vite --port 5191 --strictPort). Pega o cadeado da fila (GPU livre de outra medida).
// uso: node src/tools/diag/impacto/custo.ts [--blocos 4] [--seg 4]

import { execSync } from 'node:child_process';
import { abrirEdge } from '../folhas/cdp.ts';
import { comFila } from '../saida/fila-diag.ts';

const arg = (nome: string, padrao: string): string => {
  const i = process.argv.indexOf(`--${nome}`); return i >= 0 ? (process.argv[i + 1] ?? padrao) : padrao;
};
const blocos = Number(arg('blocos', '4')), seg = Number(arg('seg', '4'));
let carimbo = execSync('git rev-parse --short HEAD').toString().trim();
if (execSync('git status --porcelain --untracked-files=no').toString().trim()) carimbo += '*';

const PATCH = `(async () => {
  const gl = document.querySelector('canvas').getContext('webgl2'), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  if (!ext) return 'sem timer';
  const { Vfx } = await import('/src/tools/visao/vfx/vfx.ts');
  const render = Vfx.prototype.render, pend = [];
  window.__rotulo = 'aquece'; window.__gpu = {};
  Vfx.prototype.render = function () {
    const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); render.call(this); gl.endQuery(ext.TIME_ELAPSED_EXT);
    pend.push([q, window.__rotulo]);
    while (pend.length && gl.getQueryParameter(pend[0][0], gl.QUERY_RESULT_AVAILABLE)) {
      const [p, r] = pend.shift();
      if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) (window.__gpu[r] ??= []).push(gl.getQueryParameter(p, gl.QUERY_RESULT) / 1e6);
      gl.deleteQuery(p);
    }
  };
  return 'ok';
})()`;
const tecla = (c: string): string => `window.dispatchEvent(new KeyboardEvent('keydown', { code: '${c}' }))`;
const dormir = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
const pc = (o: number[], x: number): number => o[Math.min(o.length - 1, Math.floor(o.length * x))] ?? 0;

await comFila('custo do look de impacto', async () => {
  const nav = await abrirEdge('1920,1080', 9361, [], 'D:/beyblade/tmp/edge-impacto');
  try {
    await nav.cdp('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
    await nav.ir(
      'http://localhost:5191/src/tools/visao/?a=storm-pegasus-105rf&b=meteo-l-drago-lw105lf&semente=31', `document.querySelector('canvas') !== null`, 120
    );
    await dormir(4000);
    console.log(`carimbo ${carimbo} · patch ${String(await nav.avaliar(PATCH))}`);
    let look = 'impacto'; // o padrão
    const ir = async (alvo: string): Promise<void> => { // V: impacto → A → B → C → 1 (4 toques); 1 → 2 → 3 → impacto (3)
      if (alvo === 'antigo' && look !== 'antigo') for (let i = 0; i < 4; i++) await nav.avaliar(tecla('KeyV'));
      if (alvo !== 'antigo' && look === 'antigo') for (let i = 0; i < 3; i++) await nav.avaliar(tecla('KeyV'));
      look = alvo === 'antigo' ? 'antigo' : 'impacto';
    };
    for (let b = 0; b < blocos; b++) {
      for (const c of ['antigo', 'impacto', 'impacto+I']) {
        await nav.avaliar(tecla('KeyR')); // rodada nova (semente nova): os dois beys na arena
        await ir(c);
        await nav.avaliar(`window.__rotulo = 'troca'`);
        await dormir(600);
        await nav.avaliar(`window.__rotulo = '${c}'`);
        for (let t = 0; t < seg * 4; t++) { if (c === 'impacto+I') { await nav.avaliar(tecla('KeyI')); } await dormir(250); }
      }
    }
    await nav.avaliar(`window.__rotulo = 'fim'`);
    const g = await nav.avaliar('window.__gpu') as Record<string, number[]>;
    const linhas: Record<string, { n: number; p50: number; p95: number }> = {};
    for (const [k, v] of Object.entries(g)) if (!['aquece', 'troca', 'fim'].includes(k)) {
      const o = [...v].sort((x, y) => x - y);
      linhas[k] = { n: o.length, p50: Math.round(pc(o, 0.5) * 100) / 100, p95: Math.round(pc(o, 0.95) * 100) / 100 };
    }
    console.table(linhas);
    const a = linhas['antigo'], i = linhas['impacto'], ii = linhas['impacto+I'];
    if (a && i && ii) console.log(
      `Δ impacto − antigo: p50 ${(i.p50 - a.p50).toFixed(2)} ms · p95 ${(i.p95 - a.p95).toFixed(2)} ms · ondas (I − sem I): p50 ${
        (ii.p50 - i.p50).toFixed(2)
      } ms`
    );
  } finally {
    if (nav.console.length) console.log('console:\n' + nav.console.filter((x) => !x.includes('X4122') && !x.includes('SFX')).slice(0, 10).join('\n'));
    nav.fechar();
  }
});
process.exit(0);
