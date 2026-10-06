// claude---(selecao-hud)
// claude---(selecao-teclas) A grade de cartões da seleção (mockup selecao-a): todos os beys de data/beys em ordem alfabética
// dos ids, filtro por tipo, cursor 1P (vermelho) e 2P (azul). Clique = 1P, botão direito = 2P.
import { TIPOS_BEY } from '../../../content/tipos.ts';
import type { TipoBey } from '../../../content/tipos.ts';
import { classe, el } from './dom.ts';
import { NOME_TIPO, num } from './ficha.ts';
import type { Ficha } from './ficha.ts';
import { COR_TIPO } from './retratos.ts';
import type { Retratos } from './retratos.ts';

export type Filtro = TipoBey | 'todos';
export const ALEATORIO = '?';

export class Grade {
  readonly raiz: HTMLDivElement;
  /** lado 0 = 1P, 1 = 2P; id = ALEATORIO sorteia */
  aoEscolher: (lado: 0 | 1, id: string) => void = () => {};
  aoFiltro: (f: Filtro) => void = () => {};
  private readonly cartoes = new Map<string, HTMLDivElement>();
  private readonly abas = new Map<Filtro, HTMLDivElement>();
  private readonly ids: readonly string[];
  private readonly fichas: ReadonlyMap<string, Ficha>;
  private readonly retratos: Retratos;
  private filtro: Filtro = 'todos';

  constructor(ids: readonly string[], fichas: ReadonlyMap<string, Ficha>, retratos: Retratos) {
    this.ids = ids; this.fichas = fichas; this.retratos = retratos;
    this.raiz = el('div', 'centro');
    const filtros = el('div', 'filtros');
    for (const f of ['todos', ...TIPOS_BEY] as const) {
      const n = f === 'todos' ? ids.length : ids.filter((id) => fichas.get(id)?.tipo === f).length;
      const aba = el('div', '', `${f === 'todos' ? 'todos' : NOME_TIPO[f]} ${n}`);
      aba.addEventListener('click', () => this.aoFiltro(f));
      this.abas.set(f, aba);
      filtros.append(aba);
    }
    const dica = el('div', 'd');
    dica.innerHTML = 'clique 1P · direito 2P · <kbd>WASD</kbd> / <kbd>setas</kbd>';
    filtros.append(dica);
    const grade = el('div', 'grade');
    ids.forEach((id) => grade.append(this.cartao(id))); // claude---(selecao-teclas)
    grade.append(this.cartaoAleatorio());
    this.raiz.append(filtros, grade);
    this.definirFiltro('todos');
  }

  /** Os ids à vista (o filtro esconde os outros), na ordem da grade. */
  visiveis(): string[] { return this.ids.filter((id) => this.filtro === 'todos' || this.fichas.get(id)?.tipo === this.filtro); }

  definirFiltro(f: Filtro): void {
    this.filtro = f;
    for (const [k, aba] of this.abas) classe(aba, 'on', k === f);
    for (const [id, c] of this.cartoes) c.style.display = f === 'todos' || this.fichas.get(id)?.tipo === f ? '' : 'none';
  }

  marcar(par: readonly [string, string]): void {
    for (const [id, c] of this.cartoes) { classe(c, 's1', id === par[0]); classe(c, 's2', id === par[1]); }
  }

  /** A foto do .glb chegou: troca o retrato gerado. */
  atualizarFoto(id: string): void {
    const c = this.cartoes.get(id);
    if (!c) return;
    c.querySelector('img')!.src = this.retratos.url(id);
    classe(c, 'gerado', !this.retratos.temFoto(id));
  }

  private cartao(id: string): HTMLDivElement {
    const f = this.fichas.get(id)!;
    const c = el('div', 'card gerado'); // claude---(oficina-tela) combo da Oficina: a marca OFICINA no cartão
    c.innerHTML = `<div class="faixa" style="background:${COR_TIPO[f.tipo]}"></div><span class="cur c1">1P</span><span class="cur c2">2P</span>
      <div class="ft"><img alt="" src="${this.retratos.url(id)}"></div><b>${f.nome}</b><i>${f.combo || '—'} · ${num(f.massaG)} g</i>
      ${f.sentido === 'esquerda' ? '<span class="esq">ESQ</span>' : ''}${id.startsWith('combo-') ? '<span class="of">OFICINA</span>' : ''}${
  f.modos.length ? `<span class="m4">K · ${f.modos.length}</span>` : ''
}`; // claude---(selecao-teclas) sem o número 1–9 do cartão
    c.title = `${f.nome} · ${NOME_TIPO[f.tipo]} · ${num(f.massaG)} g`;
    this.ligar(c, id);
    this.cartoes.set(id, c);
    return c;
  }

  private cartaoAleatorio(): HTMLDivElement {
    const c = el('div', 'card aleatorio');
    c.innerHTML = '<div>ALEATÓRIO<div style="font-size:22px;margin:2px 0">?</div><kbd>Q</kbd> 1P · <kbd>P</kbd> 2P</div>';
    this.ligar(c, ALEATORIO);
    return c;
  }

  private ligar(c: HTMLDivElement, id: string): void {
    c.addEventListener('click', () => this.aoEscolher(0, id));
    c.addEventListener('contextmenu', (e) => { e.preventDefault(); this.aoEscolher(1, id); });
  }
}
