// claude---(selecao-c)
// O estádio no layout C: o medalhão entre o 1P e o 2P (◀ ▶ e a tecla E) e a janela "ver os N estádios" (categorias, lista e prévia).
// Só desenha e avisa; quem guarda o estádio é a tela.
import { classe, el, texto } from '../dom.ts';
import { categoriaDoEstadio, CATEGORIAS, formaDoEstadio, nomeDoEstadio, posicaoDoEstadio } from './estadios-c.ts';
import type { Categoria } from './estadios-c.ts';

const ARENA = (id: string, extra = ''): string => `<i class="sc-arena ${formaDoEstadio(id)} cat-${categoriaDoEstadio(id)} ${extra}"></i>`;

export class EstadioC {
  readonly medalhao: HTMLDivElement;
  readonly janela: HTMLDivElement;
  aoEscolher: (id: string) => void = () => {};
  /** ◀ (-1) e ▶ (+1) */
  aoPasso: (passo: -1 | 1) => void = () => {};
  private readonly arena: HTMLDivElement;
  private readonly nome: HTMLDivElement;
  private readonly sub: HTMLDivElement;
  private readonly pop: HTMLDivElement;
  private atual = '';
  private previa = '';
  private categoria: Categoria | 'todos' = 'todos';

  private readonly estadios: readonly string[];

  constructor(estadios: readonly string[]) {
    this.estadios = estadios;
    this.medalhao = el('div', 'sc-med');
    this.medalhao.innerHTML = '<div class="vs">VS</div><div class="rot">ESTÁDIO · <kbd>E</kbd> passa ao próximo</div>';
    const seta = (s: string, p: -1 | 1): HTMLDivElement => { const b = el('div', 'seta', s); b.addEventListener('click', () => this.aoPasso(p)); return b; };
    this.arena = el('div', 'arena-r');
    this.nome = el('div', 'nm'); this.sub = el('div', 'sb');
    const ver = el('div', 'ver', `VER OS ${estadios.length} ESTÁDIOS ▾`);
    ver.addEventListener('click', () => this.abrir());
    const linha = el('div', 'arena-c');
    linha.append(seta('◀', -1), this.arena, seta('▶', 1));
    this.medalhao.append(linha, this.nome, this.sub, ver);
    this.janela = el('div', 'sc-janela');
    const veu = el('div', 'veu');
    veu.addEventListener('click', () => this.fechar());
    this.pop = el('div', 'pop');
    this.janela.append(veu, this.pop);
    this.pop.addEventListener('click', (e) => this.clique(e.target as HTMLElement));
    this.pop.addEventListener('mouseover', (e) => {
      const li = (e.target as HTMLElement).closest<HTMLElement>('[data-e]');
      if (li && li.dataset['e'] !== this.previa) { this.previa = li.dataset['e']!; this.desenharPrevia(); }
    });
  }

  get aberta(): boolean { return this.janela.classList.contains('on'); }

  mostrar(id: string): void {
    this.atual = id;
    this.arena.innerHTML = ARENA(id, 'big');
    texto(this.nome, nomeDoEstadio(id));
    texto(this.sub, posicaoDoEstadio(id, this.estadios));
  }

  abrir(): void {
    this.previa = this.atual; this.categoria = 'todos';
    this.janela.classList.add('on');
    this.desenhar();
  }

  fechar(): void { this.janela.classList.remove('on'); }

  /** Com a janela aberta ela fica com o teclado: Esc fecha, Enter escolhe a prévia, ↑ ↓ andam. Devolve true se a tecla foi dela. */
  tecla(e: KeyboardEvent): boolean {
    if (!this.aberta) return false;
    if (e.code === 'Escape') this.fechar();
    else if (e.code === 'Enter' || e.code === 'NumpadEnter') this.escolher(this.previa);
    else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') {
      const l = this.lista(), i = Math.max(0, l.indexOf(this.previa));
      this.previa = l[Math.min(l.length - 1, Math.max(0, i + (e.code === 'ArrowDown' ? 1 : -1)))] ?? this.previa;
      this.desenhar();
    }
    return true;
  }

  private lista(): string[] { return this.estadios.filter((id) => this.categoria === 'todos' || categoriaDoEstadio(id) === this.categoria); }

  private escolher(id: string): void { this.fechar(); this.aoEscolher(id); }

  private clique(alvo: HTMLElement): void {
    const cat = alvo.closest<HTMLElement>('[data-c]'), li = alvo.closest<HTMLElement>('[data-e]');
    if (alvo.closest('.usar')) this.escolher(this.previa);
    else if (cat) { this.categoria = cat.dataset['c'] as Categoria | 'todos'; this.desenhar(); }
    else if (li) this.escolher(li.dataset['e']!);
  }

  private desenhar(): void {
    const n = (c: Categoria): number => this.estadios.filter((id) => categoriaDoEstadio(id) === c).length;
    const cats = [{ id: 'todos', nome: 'Todos' }, ...CATEGORIAS].map((c) => `<div class="c cat-${c.id}${
      c.id === this.categoria ? ' on' : ''}" data-c="${c.id}">${
      c.nome}<small>${c.id === 'todos' ? this.estadios.length : n(c.id as Categoria)}</small></div>`).join('');
    const nomeCat = (id: string): string => CATEGORIAS.find((c) => c.id === categoriaDoEstadio(id))!.nome;
    const lista = this.lista().map((id) => `<div class="li cat-${categoriaDoEstadio(id)}${id === this.previa ? ' on' : ''}" data-e="${id}">${
      ARENA(id)}${nomeDoEstadio(id)}<small>${nomeCat(id)}</small></div>`).join('');
    this.pop.innerHTML = `<div class="cl"><h3>CATEGORIA</h3>${cats}</div><div class="lista">${lista}</div><div class="det"></div>`;
    this.desenharPrevia();
  }

  private desenharPrevia(): void {
    const det = this.pop.querySelector('.det')!, id = this.previa;
    det.innerHTML = `${ARENA(id, 'big')}<b>${nomeDoEstadio(id)}</b><p>${posicaoDoEstadio(id, this.estadios)}. `
      + 'Passe o mouse numa linha para ver; clique para escolher.</p>'
      + '<div class="usar">ESCOLHER</div>';
    for (const li of this.pop.querySelectorAll<HTMLElement>('.li')) classe(li, 'on', li.dataset['e'] === id);
  }
}
