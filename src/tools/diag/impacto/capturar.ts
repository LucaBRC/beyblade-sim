// claude---(impacto-arena)
// Capturas da batalha DE VERDADE (sim + glb + look de impacto) no Edge headless com a GPU (folhas/cdp.ts), num relógio
// virtual: requestAnimationFrame e performance.now são trocados antes da página carregar, e cada quadro só anda quando
// o script pede (60 fps exatos, quadro a quadro, por mais lenta que seja a captura). Os marcadores verdes do contato da
// ponta (depuração) somem pelo material; o texto técnico (H) já vem escondido.
// Suba antes o vite: npx vite --port 5191 --strictPort   (precisa de public/modelos/ com os dois glb)
// uso: node src/tools/diag/impacto/capturar.ts --url "?a=...&b=...&semente=18" --de 1.2 --ate 4.5 --cada 3 --saida <pasta>
//        [--teclas KeyV,KeyI] (apertadas no instante --de) [--tela 1280,720] [--prefixo q]

import { mkdirSync } from 'node:fs';
import { abrirEdge } from '../folhas/cdp.ts';

const arg = (nome: string, padrao: string): string => {
  const i = process.argv.indexOf(`--${nome}`); return i >= 0 ? (process.argv[i + 1] ?? padrao) : padrao;
};
const url = `http://localhost:${arg('porta-vite', '5191')}/src/tools/visao/${arg('url', '')}`;
const de = Number(arg('de', '0')), ate = Number(arg('ate', '3')), cada = Number(arg('cada', '3'));
const saida = arg('saida', 'D:/beyblade/acervo/mockups-arte/impacto-arena/quadros'), prefixo = arg('prefixo', 'q');
const teclas = arg('teclas', '').split(',').filter(Boolean);
/** teclas no meio da captura: "3.0:KeyI;3.5:KeyV" (s de parede) */
const depois = arg('depois', '').split(';').filter(Boolean).map(
  (x) => { const [t = '0', k = ''] = x.split(':'); return { q: Math.round(Number(t) * 60), k }; }
);
const tela = arg('tela', '1280,720'), [W, H] = tela.split(',').map(Number) as [number, number];
mkdirSync(saida, { recursive: true });

/** Relógio virtual e o gancho de devtools do three (a cena, para esconder os marcadores). */
const INJETADO = `(() => {
  let t = 0; const fila = [];
  performance.now = () => t;
  window.requestAnimationFrame = (cb) => { fila.push(cb); return fila.length; };
  window.__pendentes = () => fila.length;
  window.__avancar = (n) => { for (let i = 0; i < n; i++) { t += 1000 / 60; const l = fila.splice(0); for (const cb of l) cb(t); } return t; };
  const dev = new EventTarget();
  dev.addEventListener('observe', (e) => { if (e.detail && e.detail.isScene) window.__cena ??= e.detail; }); /* a 1ª cena: a da batalha (o aquecimento cria outras) */
  window.__THREE_DEVTOOLS__ = dev;
  const gc = HTMLCanvasElement.prototype.getContext; /* sem isto o print às vezes pega o buffer já limpo (quadro preto) */
  HTMLCanvasElement.prototype.getContext = function (tipo, o) { return gc.call(this, tipo, tipo.startsWith('webgl') ? { ...(o || {}), preserveDrawingBuffer: true } : o); };
})();`;
const ESCONDER = `(() => { let n = 0; window.__cena.traverse((o) => { const g = o.geometry;
  if (o.isMesh && g && g.type === 'SphereGeometry' && g.parameters.radius === 0.0015) { o.material.visible = false; n++; } }); return n; })()`;

const nav = await abrirEdge(tela, 9361, [], 'D:/beyblade/tmp/edge-impacto');
try {
  await nav.cdp('Page.addScriptToEvaluateOnNewDocument', { source: INJETADO });
  await nav.cdp('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await nav.ir(url, 'window.__cena !== undefined && window.__pendentes() > 0', 120);
  console.log(`marcadores escondidos: ${String(await nav.avaliar(ESCONDER))}`);
  const q0 = Math.round(de * 60), q1 = Math.round(ate * 60);
  if (q0 > 0) await nav.avaliar(`window.__avancar(${q0})`);
  for (const k of teclas) await nav.avaliar(`window.dispatchEvent(new KeyboardEvent('keydown', { code: '${k}' }))`); // no instante --de
  for (let q = q0; q <= q1; q += cada) {
    const arquivo = `${saida}/${prefixo}${String(q).padStart(4, '0')}.png`;
    await nav.print(arquivo, W, H);
    for (let i = 0; i < cada; i++) {
      for (const d of depois) if (d.q === q + i) await nav.avaliar(`window.dispatchEvent(new KeyboardEvent('keydown', { code: '${d.k}' }))`);
      await nav.avaliar('window.__avancar(1)');
    }
  }
  console.log(`${Math.floor((q1 - q0) / cada) + 1} quadros em ${saida}`);
} finally {
  if (nav.console.length) console.log('console:\n' + nav.console.filter((x) => !x.includes('X4122')).slice(0, 12).join('\n'));
  nav.fechar();
}
process.exit(0);
