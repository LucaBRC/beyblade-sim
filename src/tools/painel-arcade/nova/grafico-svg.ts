// claude---(janela-j)
// O desenho do gráfico (graficos.ts): a miniatura ao lado de cada ajuste e a versão grande do cartão flutuante. SVG puro, sem biblioteca.
// Linha azul = a curva; tracejado âmbar = o padrão do preset; ponto = o valor de agora (âmbar quando mudou do padrão).
import type { Grafico } from './graficos.ts';

const NS = 'http://www.w3.org/2000/svg';
const s = (tag: string, a: Record<string, string | number>): SVGElement => {
  const e = document.createElementNS(NS, tag);
  for (const k in a) e.setAttribute(k, String(a[k]));
  return e;
};
const texto = (x: number, y: number, t: string, ancora: string, cor: string): SVGElement => {
  const e = s('text', { x, y, 'text-anchor': ancora, fill: cor, 'font-size': 10 });
  e.textContent = t;
  return e;
};
const caminho = (pts: readonly (readonly [number, number])[], X: (x: number) => number, Y: (y: number) => number): string =>
  pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' ');

/** `grande`: com eixos e números (cartão flutuante); senão, a miniatura (sem eixos). `mudou`: o ponto fica âmbar. */
export function desenharGrafico(g: Grafico, largura: number, altura: number, grande: boolean, mudou: boolean): SVGElement {
  const ys = g.pontos.map((p) => p[1]);
  let min = Math.min(...ys), max = Math.max(...ys);
  if (max - min < 1e-6) { min -= 1; max += 1; }
  const folga = (max - min) * 0.12;
  min -= folga; max += folga;
  const m = grande ? { l: 28, r: 8, t: 6, b: 16 } : { l: 1, r: 1, t: 2, b: 2 };
  const [a, b] = g.dom;
  const X = (x: number): number => m.l + ((x - a) / (b - a)) * (largura - m.l - m.r);
  const Y = (y: number): number => altura - m.b - ((y - min) / (max - min)) * (altura - m.t - m.b);
  const svg = s('svg', { viewBox: `0 0 ${largura} ${altura}`, preserveAspectRatio: grande ? 'xMidYMid meet' : 'none' });
  if (grande) {
    for (const y of [min + folga, (min + max) / 2, max - folga]) {
      svg.append(s('line', { x1: m.l, x2: largura - m.r, y1: Y(y), y2: Y(y), stroke: '#222a38', 'stroke-width': 1 }));
      svg.append(texto(m.l - 3, Y(y) + 3, g.fmt(y).replace(/ s$| ?%$|°$/, ''), 'end', '#626a7a'));
    }
    g.ticks.forEach(([x, nome], i, t) => svg.append(texto(X(x), altura - 2, nome, i === 0 ? 'start' : i === t.length - 1 ? 'end' : 'middle', '#8d95a5')));
  }
  const corte = g.medidoAte;
  if (corte !== undefined && grande) {
    const ate = g.pontos.filter((p) => p[0] <= corte), depois = g.pontos.filter((p) => p[0] >= corte);
    svg.append(s('path', { d: caminho(ate, X, Y), fill: 'none', stroke: '#7aa2f7', 'stroke-width': 2 }));
    svg.append(s('path', {
      d: caminho(depois, X, Y), fill: 'none', stroke: '#7aa2f7', 'stroke-width': 1.5, 'stroke-dasharray': '3 3', opacity: 0.6,
    }));
  } else {
    svg.append(s('path', {
      d: caminho(g.pontos, X, Y), fill: 'none', stroke: grande ? '#7aa2f7' : '#5f7fc4', 'stroke-width': grande ? 2 : 1.4, 'stroke-linejoin': 'round',
    }));
  }
  svg.append(s('line', {
    x1: X(g.xPadrao), x2: X(g.xPadrao), y1: m.t, y2: altura - m.b, stroke: '#ffb04a', 'stroke-width': grande ? 1.5 : 1, 'stroke-dasharray': '3 2', opacity: 0.9,
  }));
  svg.append(s('circle', {
    cx: X(g.xAtual), cy: Y(g.yAtual), r: grande ? 4 : 2.6, fill: mudou ? '#ffb04a' : '#7aa2f7', stroke: '#0e1117', 'stroke-width': 1.2,
  }));
  return svg;
}
