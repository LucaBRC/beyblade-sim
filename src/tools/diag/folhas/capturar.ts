// claude---(vfx-opus)
// As folhas das direções de VFX: para cada direção e cena, abre a demo (src/tools/visao/vfx-demo/) no Edge headless,
// espera a folha (window.__pronto) e salva o PNG. Suba antes o vite: npx vite --port 5182 --strictPort
// uso: node src/tools/diag/folhas/capturar.ts [--direcoes A,B,C] [--cenas choque-forte,...] [--saida D:/beyblade/acervo/mockups-arte/vfx-opus]

import { mkdirSync } from 'node:fs';
import { abrirEdge } from './cdp.ts';

const arg = (nome: string, padrao: string): string => {
  const i = process.argv.indexOf(`--${nome}`); return i >= 0 ? (process.argv[i + 1] ?? padrao) : padrao;
};
const direcoes = arg('direcoes', 'A,B,C').split(',');
const cenas = arg('cenas', 'choque-forte,choque-borracha,niveis,parede,lancamento,ring-out,rastro,deslize-parou').split(',');
const saida = arg('saida', 'D:/beyblade/acervo/mockups-arte/vfx-opus');
const porta = arg('porta-vite', '5182');
mkdirSync(saida, { recursive: true });

const W = 2560, H = 776;
const nav = await abrirEdge(`${W},${H}`);
try {
  const gpu = await nav.avaliar(`(() => { const g = document.createElement('canvas').getContext('webgl2');
    return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL); })()`);
  console.log(`GPU: ${String(gpu)}`);
  for (const d of direcoes) {
    for (const c of cenas) {
      const t0 = Date.now();
      await nav.ir(`http://localhost:${porta}/src/tools/visao/vfx-demo/?direcao=${d}&cena=${c}`, 'window.__pronto === true', 90);
      const arquivo = `${saida}/${d}-${c}.png`;
      await nav.print(arquivo, W, H);
      console.log(`${arquivo} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    }
  }
} finally {
  if (nav.console.length) console.log('console:\n' + nav.console.slice(0, 20).join('\n'));
  nav.fechar();
}
process.exit(0);
