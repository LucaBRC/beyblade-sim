// claude---(janela-arcade)
// O cartão de sliders da janela arcade: nome legível, valor com unidade, faixa embaixo e o hover com a descrição.
// Mexer manda só a chave mexida (em SI) por `aoMudar`; o estado que a batalha devolve atualiza os valores e a marca
// "não salvo". A conversão e o texto saem de modelo.ts.
import { comDica } from './dica.ts';
import { formatar, siDe } from './modelo.ts';
import type { Slider } from './modelo.ts';

interface Linha { s: Slider; raiz: HTMLElement; entrada: HTMLInputElement; valor: HTMLElement; arrastando: boolean }

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, classe: string, texto = ''): HTMLElementTagNameMap[K] => {
  const x = document.createElement(tag);
  x.className = classe;
  if (texto) x.textContent = texto;
  return x;
};

export class Sliders {
  private readonly linhas = new Map<string, Linha>();

  constructor(raiz: HTMLElement, botoes: readonly Slider[], aoMudar: (chave: string, si: number) => void) {
    for (const s of botoes) {
      const linha = comDica(el('div', 'linha'), s.descricao, s.nome);
      const topo = el('div', 'topo');
      const valor = el('span', 'valor', formatar(s, s.valorSi));
      topo.append(el('span', 'nome', s.nome), el('span', 'marca', 'não salvo'), valor);
      const entrada = el('input', 'slider');
      entrada.type = 'range';
      entrada.min = String(s.min);
      entrada.max = String(s.max);
      entrada.step = String(s.passo);
      entrada.value = String(s.valorSi * s.fator);
      const faixa = el('div', 'faixa');
      faixa.append(el('span', '', formatar(s, s.minSi)), el('span', '', s.salva ? '' : 'não salvo pela janela'), el('span', '', formatar(s, s.maxSi)));
      linha.append(topo, entrada, faixa);
      raiz.appendChild(linha);
      const l: Linha = { s, raiz: linha, entrada, valor, arrastando: false };
      entrada.addEventListener('pointerdown', () => { l.arrastando = true; });
      entrada.addEventListener('pointerup', () => { l.arrastando = false; });
      entrada.addEventListener('input', () => {
        const si = siDe(s, Number(entrada.value));
        valor.textContent = formatar(s, si);
        aoMudar(s.chave, si);
      });
      this.linhas.set(s.chave, l);
    }
  }

  /** Valores (SI) e chaves alteradas e não salvas, como a batalha os tem; o slider que o dono arrasta agora fica como está. */
  atualizar(valores: Readonly<Record<string, number>>, alterados: readonly string[]): void {
    for (const [chave, l] of this.linhas) {
      l.raiz.classList.toggle('alterado', alterados.includes(chave));
      const v = valores[chave];
      if (v === undefined || l.arrastando) continue;
      l.entrada.value = String(v * l.s.fator);
      l.valor.textContent = formatar(l.s, v);
    }
  }
}
