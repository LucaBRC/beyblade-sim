// claude---(janela-j)
// A coluna "Seu ajuste agora" (mockup B): só o que mudou do padrão do preset, uma linha por ajuste com o de → para e o ↺ que volta só ele.
// "tudo ao padrão" volta todos (o Padrão do perfil, que também apaga o salvo, é o botão do topo). A lista vem de seu-ajuste.ts.
import { el } from '../dom.ts';
import type { Mudanca } from './seu-ajuste.ts';

export class SeuAjusteUi {
  private readonly lista = el('div', 'dlista');
  private readonly cont = el('span', 'cont');

  private readonly voltar: (chave: string) => void;

  constructor(raiz: HTMLElement, voltar: (chave: string) => void, tudo: () => void) {
    this.voltar = voltar;
    const cab = el('div', 'cab'), b = el('button', 'volta', 'tudo ao padrão');
    b.type = 'button'; b.title = 'volta todos os ajustes mexidos ao padrão do preset (não apaga o salvo no perfil)';
    b.addEventListener('click', tudo);
    cab.append(el('b', '', 'Seu ajuste agora'), this.cont, b);
    raiz.append(cab, this.lista);
  }

  atualizar(itens: readonly Mudanca[]): void {
    this.cont.textContent = itens.length > 0 ? `${itens.length} alterado${itens.length > 1 ? 's' : ''}` : '';
    this.lista.replaceChildren();
    if (itens.length === 0) { this.lista.append(el('div', 'vazio', 'Tudo no padrão do preset.')); return; }
    for (const i of itens) {
      const linha = el('div', 'dl'), v = el('span', 'v'), r = el('button', 'volta', '↺');
      r.type = 'button'; r.title = 'volta só este ajuste ao padrão'; r.addEventListener('click', () => this.voltar(i.chave));
      v.append(el('s', '', i.de), el('b', '', i.para));
      linha.append(el('span', 'n', i.nome), el('span', 'o', i.onde), v, r);
      this.lista.append(linha);
    }
  }
}
