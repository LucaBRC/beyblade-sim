// claude---(oficina-tela)
// Prints da Oficina no Edge headless (cdp.ts, perfil próprio: só fecha o Edge DELE). Suba antes o vite com o arquivo de combos
// num temporário, para não sujar o do dono:
//   BEYBLADE_COMBOS=D:/beyblade/tmp/oficina-captura/combos-salvos.json npx vite --port 5199 --strictPort
// uso: node src/tools/diag/oficina-capturar.ts [--porta-vite 5199] [--saida D:/beyblade/renders/oficina]
// Tira: 1) a bancada com um combo válido, 2) uma peça bloqueada (a roda do L-Drago Destroy, com o motivo à vista), 3) a seleção
// com o combo salvo (marca OFICINA), 4) a batalha com ele. Abre com ?oficina=1 (liga a Oficina só nesta página, como o ?cpu=).
import { mkdirSync } from 'node:fs';
import { abrirEdge } from './folhas/cdp.ts';

const arg = (nome: string, padrao: string): string => {
  const i = process.argv.indexOf(`--${nome}`); return i >= 0 ? (process.argv[i + 1] ?? padrao) : padrao;
};
const porta = arg('porta-vite', '5199'), saida = arg('saida', 'D:/beyblade/renders/oficina');
mkdirSync(saida, { recursive: true });
let W = 1600, H = 900; // a janela headless tem menos área útil que o --window-size: o print usa a área de verdade (innerWidth × innerHeight)
const dormir = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
const nav = await abrirEdge(`${W},${H + 92}`, 9361, [], 'D:/beyblade/tmp/edge-oficina');
const js = (s: string): Promise<unknown> => nav.avaliar(s);
const clicar = (sel: string): Promise<unknown> => js(
  `(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) throw new Error('sem ${sel}'); e.click(); return true; })()`
);
const vistaPronta =
  "!!document.querySelector('#oficina.aberta') && document.querySelectorAll('.of-rot').length >= 4 && document.querySelectorAll('.of-peca img').length > 3";
try {
  // 1) a bancada: Galaxy Pegasus no 1P, trocando o track pelo do Storm (105) e a ponta pela WD
  await nav.ir(`http://localhost:${porta}/src/tools/visao/?a=galaxy-pegasus-w105r2f&b=rock-leone-145wb&oficina=1`, vistaPronta, 120);
  [W, H] = (await js('[innerWidth, innerHeight]')) as [number, number];
  await clicar('.of-slot:nth-child(4)'); await dormir(300);
  await clicar('.of-peca[data-id="105"]'); await dormir(300);
  await clicar('.of-slot:nth-child(5)'); await dormir(300);
  await clicar('.of-peca[data-id="wd"]'); await dormir(4000);
  await nav.print(`${saida}/1-oficina-combo-valido.png`, W, H);
  console.log(
    `1: ${String(await js("document.querySelector('.of-rod .selo').textContent + ' · ' + document.querySelector('.of-rod').innerText.replace(/\\s+/g, ' ')"))}`
  );
  // 2) bloqueada: o encaixe da roda, com o cartão do L-Drago Destroy à vista
  await clicar('.of-slot:nth-child(3)'); await dormir(4000);
  await js("document.querySelector('.of-peca[data-id=\"l-drago-destroy\"]').scrollIntoView({ block: 'center' }); true");
  await dormir(500);
  await nav.print(`${saida}/2-oficina-peca-bloqueada.png`, W, H);
  console.log(`2: ${String(await js("document.querySelector('.of-peca[data-id=\"l-drago-destroy\"]').title"))}`);
  // 3) salvar o combo (o diálogo) e batalhar: a seleção abre com o combo no 1P
  await clicar('.of-rod [data-acao="salvar"]'); await dormir(200);
  await js("(() => { const i = document.querySelector('.of-dialogo input'); i.value = 'Galaxy da Oficina'; return true; })()");
  await clicar('.of-dialogo [data-d="ok"]'); await dormir(1500);
  console.log(`salvo: ${String(await js("document.querySelector('.of-msg').textContent"))}`);
  await clicar('.of-rod [data-acao="batalhar"]'); await dormir(5000);
  await nav.print(`${saida}/3-selecao-com-combo.png`, W, H);
  console.log(`3: ${String(await js("[...document.querySelectorAll('#selecao .card')].filter((c) => c.querySelector('.of')).map((c) => c.querySelector('b').textContent + (c.classList.contains('s1') ? ' (1P)' : '')).join(', ')"))}`);
  // 4) a batalha com o combo (o modelo montado das peças, oficina/modelo-combo.ts)
  await clicar('.lancar'); await dormir(4500);
  await nav.print(`${saida}/4-batalha-com-combo.png`, W, H);
} finally {
  if (nav.console.length) console.log('console:\n' + nav.console.slice(0, 20).join('\n'));
  nav.fechar();
}
process.exit(0);
