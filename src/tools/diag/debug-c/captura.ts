// claude---(debug-c) captura o modo C num Edge sem tela: liga o C, espera o 1º choque e grava a tela logo depois
import { abrirEdge } from '../folhas/cdp.ts';

const [url, tickAlvo = '13600', saida = 'D:/beyblade/acervo/mockups-arte/debug-c/choque.png'] = process.argv.slice(2);
const nav = await abrirEdge('1600,900', 9361);
try {
  await nav.ir(url!, `!!document.querySelector("canvas")`, 90);
  const tick = (): Promise<unknown> => nav.avaliar(`Number(document.body.textContent.match(/tick\\s+(\\d+)/)?.[1] ?? -1)`);
  for (let i = 0; i < 300 && Number(await tick()) < 200; i++) await new Promise((r) => setTimeout(r, 100));
  await nav.avaliar(`window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyC', key: 'c' })); true`);
  for (let i = 0; i < 1200 && Number(await tick()) < Number(tickAlvo); i++) await new Promise((r) => setTimeout(r, 100));
  await nav.avaliar(`window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ' })); true`);
  await new Promise((r) => setTimeout(r, 400));
  const { mkdirSync } = await import('node:fs'); mkdirSync(saida.replace(/[^/]+$/, ''), { recursive: true });
  await nav.print(saida, 1600, 900);
  console.log(`capturado no tick ${await tick()} → ${saida}`, nav.console.filter((m) => /error/i.test(m)).join('\n'));
} finally { nav.fechar(); }
