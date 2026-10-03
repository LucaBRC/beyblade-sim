// claude---(selecao-hud)
// A transição de 2 s entre o LANÇAR e a batalha, no clima da arena do torneio (mockup selecao-d): os dois nomes sob os
// holofotes, o telão e a contagem 3 · 2 · 1 · LANÇAR!. Fica por cima do estádio (a rodada já montada, pausada).
import { el } from './dom.ts';
import { NOME_TIPO, num } from './ficha.ts';
import type { Ficha } from './ficha.ts';

/** Duração da transição, ms (pedido do dono: 2 s). */
export const DURACAO_TRANSICAO_MS = 2000;
const CONTAGEM = ['3', '3 · 2', '3 · 2 · 1', '3 · 2 · 1 · LANÇAR!'];

export class Transicao {
  readonly raiz: HTMLDivElement;
  private timers: number[] = [];

  constructor() {
    this.raiz = el('div');
    this.raiz.id = 'transicao';
  }

  get ativa(): boolean { return this.timers.length > 0; }

  /** Mostra a transição e chama `aoFim` depois de 2 s. Outra chamada com ela ativa é ignorada (não empilha). */
  mostrar(a: Ficha, b: Ficha, estadio: string, modos: readonly [string, string], aoFim: () => void): void {
    if (this.ativa) return;
    const lado = (f: Ficha, i: 0 | 1): string => {
      const chips = [`<span class="chip ${f.tipo}">${NOME_TIPO[f.tipo]}</span>`, `<span class="chip">${num(f.massaG)} g</span>`,
        `<span class="chip">giro à ${f.sentido}</span>`];
      if (i === 1) chips.reverse();
      const pecas = f.pecas.filter((p) => p.nome !== null).map((p) => p.nome).join(' · ');
      return `<div class="lado t${i + 1}"><em>${i === 0 ? '1P · VERMELHO' : 'AZUL · 2P'}</em><h3>${f.nome}</h3><b>${f.combo}</b>
        <div class="chips">${chips.join('')}</div><p>${pecas}</p>${modos[i] ? `<p style="color:#ffd23f">modo: ${modos[i]}</p>` : ''}</div>`;
    };
    this.raiz.innerHTML = `<div class="fundo"></div><div class="luz l1"></div><div class="luz l2"></div>
      <div class="tel">BEY BATTLE<small>ESTÁDIO ${estadio}</small></div>${lado(a, 0)}${lado(b, 1)}<div class="cont">${CONTAGEM[0]}</div>`;
    const cont = this.raiz.querySelector<HTMLDivElement>('.cont')!;
    this.raiz.classList.remove('on');
    void this.raiz.offsetWidth; // reinicia a animação de saída
    this.raiz.classList.add('on');
    document.body.classList.add('em-transicao'); // o HUD some enquanto a transição está na frente
    const passo = DURACAO_TRANSICAO_MS / CONTAGEM.length;
    CONTAGEM.forEach((t, i) => { if (i > 0) this.timers.push(window.setTimeout(() => { cont.textContent = t; }, i * passo)); });
    this.timers.push(window.setTimeout(() => { this.parar(); aoFim(); }, DURACAO_TRANSICAO_MS));
  }

  /** Some sem chamar o fim. */
  parar(): void {
    for (const t of this.timers) window.clearTimeout(t);
    this.timers = [];
    this.raiz.classList.remove('on');
    document.body.classList.remove('em-transicao');
  }
}
