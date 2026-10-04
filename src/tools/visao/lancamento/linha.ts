// claude---(tela-lancamento)
// O desenho de uma linha da barra de lançamento: trilho, faixa verde, agulha e a força em número. Só DOM; a lógica está em agulha.ts.
// Layout e ideia do `launchBar()` do beyblade-arena (ui.ts), reescritos para o nosso HUD (lancamento.css).
import type { Guia } from './agulha.ts';

export interface Linha {
  readonly raiz: HTMLElement;
  readonly agulha: HTMLElement;
  readonly valor: HTMLElement;
}

const pct = (x: number): string => `${(x * 100).toFixed(2)}%`;

/** `rotulo`: "1P"/"2P" (só quando os dois lados são humanos); `lado` pinta o rótulo na cor do lado. */
export function criarLinha(lado: 0 | 1, rotulo: string | null, guia: Guia): Linha {
  const raiz = document.createElement('div');
  raiz.className = `lc-linha lado${lado}`;
  if (rotulo) raiz.insertAdjacentHTML('beforeend', `<b class="lc-lado">${rotulo}</b>`);
  const trilho = document.createElement('div');
  trilho.className = 'lc-trilho';
  const faixa = document.createElement('div');
  faixa.className = 'lc-guia';
  faixa.style.left = pct(guia.de);
  faixa.style.width = pct(guia.ate - guia.de);
  const agulha = document.createElement('div');
  agulha.className = 'lc-agulha';
  trilho.append(faixa, agulha);
  const valor = document.createElement('span');
  valor.className = 'lc-valor';
  raiz.append(trilho, valor);
  return { raiz, agulha, valor };
}

/** Põe a agulha na posição (0 a 1) e escreve a força; `travada` acende a linha (a agulha parou). */
export function mostrar(l: Linha, posicao: number, forca: number, travada: boolean): void {
  l.agulha.style.left = `calc(${pct(posicao)} - 2px)`;
  l.valor.textContent = forca.toFixed(2).replace('.', ',');
  l.raiz.classList.toggle('travada', travada);
}
