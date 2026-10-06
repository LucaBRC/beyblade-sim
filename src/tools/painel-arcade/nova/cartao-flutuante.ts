// claude---(janela-j)
// O cartão flutuante do mockup C: o gráfico grande do ajuste escolhido, ao lado do painel e apontando para a linha dele. Mostra "agora",
// "padrão do preset" e a diferença, a legenda, o aviso de estimativa e "Mexe em:" (as chaves que o controle mexe, em português).
import { el } from '../dom.ts';
import { desenharGrafico } from './grafico-svg.ts';
import type { Grafico } from './graficos.ts';

const leitura = (rotulo: string, valor: string, classe = ''): HTMLElement => {
  const d = el('div', classe, rotulo);
  d.append(el('b', '', valor));
  return d;
};

export class CartaoFlutuante {
  private readonly raiz: HTMLElement;

  constructor(raiz: HTMLElement) { this.raiz = raiz; }

  esconder(): void { this.raiz.classList.remove('vis'); }

  /** `nome`: o título; `ancora`: a linha do ajuste, para a seta apontar para ela. */
  mostrar(nome: string, g: Grafico, mudou: boolean, ancora: HTMLElement): void {
    const r = this.raiz;
    r.className = 'fly vis';
    r.replaceChildren();
    const titulo = el('h4', '', nome);
    titulo.append(el('small', '', 'o que o ajuste faz'));
    const eixo = el('div', 'eixo', `${g.eixoY} · demais ajustes como estão · eixo de baixo: ${g.eixoX}`);
    const igual = Math.abs(g.yAtual - g.yPadrao) < 1e-6;
    const leit = el('div', 'leit');
    leit.append(leitura('agora', g.fmt(g.yAtual), igual ? 'ag igual' : 'ag'), leitura('padrão do preset', g.fmt(g.yPadrao), 'pad'));
    if (!igual) leit.append(leitura('diferença', `${g.yAtual >= g.yPadrao ? '+' : '−'}${g.fmt(Math.abs(g.yAtual - g.yPadrao))}`, 'dif'));
    const leg = el('div', 'leg');
    const marca = (cor: string, t: string): HTMLElement => {
      const x = el('span', '', t);
      x.prepend(Object.assign(el('i', ''), { style: `background:${cor}` }));
      return x;
    };
    leg.append(marca('#ffb04a', 'padrão do preset'), marca(mudou ? '#ffb04a' : '#7aa2f7', 'valor de agora'), el('span', 'nota', g.nota));
    r.append(titulo, eixo, desenharGrafico(g, 340, 120, true, mudou), leit, leg);
    if (g.mexe) { const m = el('div', 'mexe'); m.append(el('b', '', 'Mexe em:'), ` ${g.mexe}`); r.append(m); }
    const caixa = ancora.getBoundingClientRect(), alto = r.getBoundingClientRect().height, cy = caixa.top + caixa.height / 2;
    const topo = Math.min(Math.max(cy - alto / 2, window.innerHeight * 0.05), window.innerHeight - alto - 8);
    r.style.top = `${topo}px`;
    r.style.setProperty('--ay', `${cy - topo}px`);
  }
}
