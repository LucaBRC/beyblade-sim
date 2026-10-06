// claude---(sfx-novo)
// A página de audição (ouvir.html, ao lado dos WAVs): um botão por evento por direção, lado a lado, as 3 demos
// e a tabela de medidas. Toca com HTMLAudioElement (funciona em file://; fetch + decodeAudioData não funciona).

import { EVENTOS, type Direcao } from './eventos.ts';
import type { Linha } from './gerar.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const f1 = (v: number) => (Number.isFinite(v) ? v.toFixed(1) : '−∞');

export function pagina(
  dirs: readonly Direcao[], linhas: readonly Linha[], resumo: readonly string[], demos: readonly { letra: string; ganhoDb: number; reducaoMaxDb: number }[]
): string {
  const med = (letra: string, ev: string) => linhas.find((l) => l.direcao === letra && l.evento === ev)?.m;
  const grupos = [...new Set(EVENTOS.map((e) => e.grupo))];
  const linhasEventos = grupos.map((g) => `<tr class="grupo"><th colspan="${dirs.length + 1}">${esc(g)}</th></tr>` + EVENTOS.filter(
    (e) => e.grupo === g
  ).map((e) =>
    `<tr><td>${esc(e.rotulo)}${e.novo ? ' <span class="novo">novo</span>' : ''}</td>${dirs.map((d) => {
      const m = med(d.letra, e.id)!;
      return `<td><button data-src="${d.letra}/${e.id}.wav" data-loop="${e.loop ? 1 : 0}">▶ ${d.letra}</button><small>${
        m.duracao.toFixed(2)
      } s · pico ${f1(m.pico)}</small></td>`;
    }).join('')}</tr>`).join('')).join('');
  const tabela = linhas.map(
    (l) => `<tr><td>${
      esc(l.arquivo)
    }</td><td>${f1(l.m.pico)}</td><td>${f1(l.m.rms)}</td><td>${f1(l.m.lufsI)}</td><td>${f1(l.m.lufsM)}</td><td>${l.alvo ?? ''}</td><td>${
      Math.round(l.m.centroide)
    }</td><td>${Math.round(l.m.dominante)}</td><td>${l.m.saturadas}</td></tr>`
  ).join('');
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Propostas de SFX</title><style>
:root{--fundo:#f6f5f2;--texto:#1d1d1f;--sutil:#6b6b70;--linha:#dcdad4;--botao:#e8e6e0;--ativo:#c8441f;--novo:#2f6f3e}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--fundo:#17171a;--texto:#ececef;--sutil:#9a9aa2;--linha:#33333a;--botao:#26262c;--ativo:#ff7a50;--novo:#7fd18f}}
:root[data-theme="dark"]{--fundo:#17171a;--texto:#ececef;--sutil:#9a9aa2;--linha:#33333a;--botao:#26262c;--ativo:#ff7a50;--novo:#7fd18f}
body{background:var(--fundo);color:var(--texto);font:15px/1.45 system-ui,sans-serif;margin:0 auto;max-width:1100px;padding:16px}
h1{font-size:22px;margin:8px 0}h2{font-size:17px;margin:28px 0 8px}p,li{color:var(--sutil)}
.dirs{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}.dir{border:1px solid var(--linha);border-radius:8px;padding:12px}
.dir h3{margin:0 0 6px;font-size:16px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid var(--linha);padding:6px 8px;text-align:left;vertical-align:top}
tr.grupo th{padding-top:16px;font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--sutil)}
button{background:var(--botao);color:var(--texto);border:1px solid var(--linha);border-radius:6px;padding:6px 12px;font:inherit;cursor:pointer;min-width:64px}
button.tocando{border-color:var(--ativo);color:var(--ativo)}small{display:block;color:var(--sutil);font-size:12px}
.novo{color:var(--novo);font-size:12px;font-weight:600}.rolar{overflow-x:auto}.medidas td{font-variant-numeric:tabular-nums;font-size:13px}
</style></head><body>
<h1>Propostas de SFX: 3 direções</h1>
<p>Clique para tocar; os loops (giro e raspão) tocam até clicar de novo. Os alvos de volume são os mesmos nas três direções, então a comparação é de timbre.</p>
<div class="dirs">${dirs.map((d) => `<div class="dir"><h3>${d.letra}: ${esc(d.nome)}</h3><p>${esc(d.resumo)}</p></div>`).join('')}</div>
<h2>Batalha-demo (${med(dirs[0]!.letra, 'demo')!.duracao.toFixed(1)} s)</h2>
<p>Fatos reais do replay <code>duelo-pegasus-ldrago</code> nos ticks deles (contagem antes do tick 0); os últimos 4 s são roteirizados (fortíssimo, ring-out, mesa, stinger), porque o replay não tem fim de rodada.</p>
<table><tr>${
  dirs.map(
    (d) => {
      const m = med(d.letra, 'demo')!, x = demos.find((y) => y.letra === d.letra)!;
      return `<td><button data-src="demo-${d.letra}.wav" data-loop="0">▶ demo ${d.letra}</button><small>${
        f1(m.lufsI)
      } LUFS · pico ${f1(m.pico)} dBFS · limitador ${
        f1(x.reducaoMaxDb)
      } dB</small></td>`;
    }
  ).join('')
}</tr></table>
<details><summary>Linha do tempo da demo</summary><ul>${resumo.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></details>
<h2>Eventos</h2>
<div class="rolar"><table><tr><th>evento</th>${dirs.map((d) => `<th>${d.letra}</th>`).join('')}</tr>${linhasEventos}</table></div>
<h2>Medidas</h2>
<p>Pico de amostra (dBFS, sem sobreamostragem), RMS do arquivo, LUFS integrado (I) e momentâneo máximo (M) pela BS.1770. Sons curtos normalizados por M; loops por I. Centroide e frequência dominante em Hz; "sat" = amostras no teto de 16 bits.</p>
<div class="rolar"><table class="medidas"><tr><th>arquivo</th><th>pico</th><th>RMS</th><th>I</th><th>M</th><th>alvo</th><th>centroide</th><th>dominante</th><th>sat</th></tr>${tabela}</table></div>
<script>
let atual=null,botao=null;
document.addEventListener('click',e=>{const b=e.target.closest('button[data-src]');if(!b)return;
if(atual){atual.pause();botao.classList.remove('tocando');if(botao===b){atual=null;botao=null;return;}}
const a=new Audio(b.dataset.src);a.loop=b.dataset.loop==='1';a.play();atual=a;botao=b;b.classList.add('tocando');
a.addEventListener('ended',()=>{b.classList.remove('tocando');if(atual===a){atual=null;botao=null;}});});
</script></body></html>`;
}
