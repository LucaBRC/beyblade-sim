// claude---(selecao-c)
// O dropdown das variações de um grupo (layout C): retrato pequeno, nome completo e tipo de cada bey da besta. Clique escolhe para o lado que abriu
// (botão direito escolhe o 2P); com o teclado: ↑ ↓ andam, Enter escolhe, Esc fecha. Fica dentro do `.sc-gr` e se posiciona pelo cartão.
import { classe, el } from '../dom.ts';
import { NOME_TIPO } from '../ficha.ts';
import type { Ficha } from '../ficha.ts';
import type { Retratos } from '../retratos.ts';

export class VariacoesC {
  readonly raiz: HTMLDivElement;
  aoEscolher: (lado: 0 | 1, id: string) => void = () => {};
  private readonly menu: HTMLDivElement;
  private ids: readonly string[] = [];
  private foco = 0;
  private lado: 0 | 1 = 0;

  private readonly fichas: ReadonlyMap<string, Ficha>;
  private readonly retratos: Retratos;

  constructor(fichas: ReadonlyMap<string, Ficha>, retratos: Retratos) {
    this.fichas = fichas; this.retratos = retratos;
    this.raiz = el('div', 'sc-var');
    const veu = el('div', 'veu');
    veu.addEventListener('click', () => this.fechar());
    veu.addEventListener('contextmenu', (e) => { e.preventDefault(); this.fechar(); });
    this.menu = el('div', 'menu');
    this.raiz.append(veu, this.menu);
    this.menu.addEventListener('click', (e) => this.clicar(e, this.lado));
    this.menu.addEventListener('contextmenu', (e) => { e.preventDefault(); this.clicar(e, 1); });
  }

  get aberta(): boolean { return this.raiz.classList.contains('on'); }

  /** Abre junto de `cartao` com os `ids` do grupo (o `atual` já vem marcado). `pai` é o `.sc-gr`, de onde saem as coordenadas (a tela é escalada). */
  abrir(cartao: HTMLElement, pai: HTMLElement, nome: string, ids: readonly string[], atual: string, lado: 0 | 1): void {
    this.ids = ids; this.lado = lado;
    this.foco = Math.max(0, ids.indexOf(atual));
    this.desenhar(nome);
    this.raiz.classList.add('on');
    const c = cartao.getBoundingClientRect(), p = pai.getBoundingClientRect(), k = p.width / 1552;
    const altura = Math.min(ids.length * 40 + 44, 330), x = Math.min((c.left - p.left) / k, 1552 - 420);
    const abaixo = (c.bottom - p.top) / k, acima = (c.top - p.top) / k;
    this.menu.style.left = `${Math.max(0, x)}px`;
    this.menu.style.top = `${abaixo + altura < 470 ? abaixo + 4 : Math.max(-300, acima - altura - 4)}px`;
    this.menu.style.maxHeight = '330px';
    this.menu.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
  }

  fechar(): void { this.raiz.classList.remove('on'); }

  /** Com o dropdown aberto ele fica com todas as teclas. Devolve true se a tecla foi dele. */
  tecla(e: KeyboardEvent): boolean {
    if (!this.aberta) return false;
    if (e.code === 'Escape' || e.code === 'KeyV') this.fechar();
    else if (e.code === 'Enter' || e.code === 'NumpadEnter') this.escolher(this.lado, this.ids[this.foco]!);
    else if (e.code === 'ArrowDown' || e.code === 'ArrowUp' || e.code === 'KeyS' || e.code === 'KeyW') {
      this.foco = Math.min(this.ids.length - 1, Math.max(0, this.foco + (e.code === 'ArrowDown' || e.code === 'KeyS' ? 1 : -1)));
      this.marcar();
    }
    return true;
  }

  private escolher(lado: 0 | 1, id: string): void { this.fechar(); this.aoEscolher(lado, id); }

  private clicar(e: MouseEvent, lado: 0 | 1): void {
    const id = (e.target as HTMLElement).closest<HTMLElement>('[data-id]')?.dataset['id'];
    if (id) this.escolher(lado, id);
  }

  private marcar(): void {
    [...this.menu.querySelectorAll<HTMLElement>('.it')].forEach((it, i) => classe(it, 'on', i === this.foco));
    this.menu.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
  }

  private desenhar(nome: string): void {
    const itens = this.ids.map((id, i) => {
      const f = this.fichas.get(id)!;
      return `<div class="it${i === this.foco ? ' on' : ''}" data-id="${id}"><img alt="" src="${this.retratos.url(id)}">`
        + `<span class="nm">${f.nome} <em>${f.combo}</em></span>`
        + `<small class="${f.tipo}">${NOME_TIPO[f.tipo]}</small></div>`;
    });
    this.menu.innerHTML = `<h4>${nome.toUpperCase()} · ${this.ids.length} VARIAÇÕES<kbd>↑↓</kbd><kbd>Enter</kbd></h4>${itens.join('')}`;
  }
}
