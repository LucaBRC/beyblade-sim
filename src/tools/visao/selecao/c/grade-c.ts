// claude---(selecao-c)
// A faixa de filtros, a busca e a grade larga (12 colunas) do layout C. claude---(variacoes-grade) Variações SOLTAS (padrão: um cartão por bey, sem dropdown)
// ou AGRUPADAS (o que segue): um cartão por BESTA (grupos-c.ts): o bey do cartão é o escolhido, se for do grupo,
// senão o representante; o número no canto é quantas variações passam nos filtros. Cada bey cabe inteiro no quadrado (retrato com margem, object-fit:
// contain). Clique = 1P, botão direito = 2P: num grupo com mais de um bey o clique abre o dropdown das variações (variacoes-c.ts).
import { classe, el, texto } from '../dom.ts';
import { ALEATORIO } from '../escolha.ts'; // claude---(selecao-c-padrao)
import { num } from '../ficha.ts';
import type { Ficha } from '../ficha.ts';
import type { Retratos } from '../retratos.ts';
import { contagens, ehComboDoDono, FILTRO_C_INICIAL, filtrarBeys } from './filtros-c.ts';
import type { FiltroC } from './filtros-c.ts';
import { rostoDoGrupo, soltas } from './grupos-c.ts';
import type { Grupo } from './grupos-c.ts';
import { VariacoesC } from './variacoes-c.ts';

type Alternavel = 'giro:direita' | 'giro:esquerda' | 'quatroD' | 'modos' | 'combos';
const TIPOS = [['todos', 'Todos'], ['ataque', 'Ataque'], ['defesa', 'Defesa'], ['stamina', 'Stamina'], ['equilibrio', 'Equilíbrio']] as const;
const TOGGLES: readonly (readonly [Alternavel, string, string])[] = [
  ['giro:direita', '↻ Direita', 'direita'], ['giro:esquerda', '↺ Esquerda', 'esquerda'], ['quatroD', '4D', 'quatroD'], ['modos', 'Com modos', 'modos'],
  ['combos', '★ Meus combos', 'combos'],
];

interface Cartao { readonly el: HTMLDivElement; readonly grupo: Grupo; rosto: string; passam: string[] }

export class GradeC {
  readonly raiz: HTMLDivElement;
  /** lado 0 = 1P, 1 = 2P; id = ALEATORIO sorteia */
  aoEscolher: (lado: 0 | 1, id: string) => void = () => {};
  private readonly cartoes: Cartao[] = [];
  private readonly porBey = new Map<string, Cartao>();
  private readonly botoes = new Map<string, HTMLDivElement>();
  private readonly busca: HTMLInputElement;
  private readonly contador: HTMLSpanElement;
  private readonly grade: HTMLDivElement;
  private readonly variacoes: VariacoesC;
  private readonly ids: readonly string[];
  private readonly grupos: readonly Grupo[]; // claude---(variacoes-grade)
  private agrupadas: boolean; // claude---(variacoes-grade)
  private readonly lerAgrupadas: (() => boolean) | undefined;
  private readonly fichas: ReadonlyMap<string, Ficha>; private readonly retratos: Retratos;
  private filtro: FiltroC = FILTRO_C_INICIAL;
  private par: readonly [string, string] = ['', ''];

  constructor(ids: readonly string[], fichas: ReadonlyMap<string, Ficha>, retratos: Retratos, grupos: readonly Grupo[], lerAgrupadas?: () => boolean) {
    this.ids = ids; this.fichas = fichas; this.retratos = retratos; this.grupos = grupos;
    this.lerAgrupadas = lerAgrupadas; this.agrupadas = lerAgrupadas?.() ?? false; // claude---(variacoes-grade) a opção da J (sem ela: soltas)
    this.raiz = el('div', 'sc-gr');
    const n = contagens(ids, fichas);
    const fx = el('div', 'sc-fx'), tipos = el('div', 'sc-filtros'), outros = el('div', 'sc-filtros');
    for (const [t, nome] of TIPOS) tipos.append(this.botao(`tipo:${t}`, `${nome} ${n[t]}`, () => this.mudar({ tipo: t })));
    for (const [k, nome, c] of TOGGLES) outros.append(this.botao(k, `${nome} ${n[c]}`, () => this.alternar(k)));
    this.busca = el('input', 'sc-busca');
    this.busca.type = 'search'; this.busca.placeholder = 'buscar bey por nome…  ( / )'; this.busca.autocomplete = 'off';
    this.busca.addEventListener('input', () => this.mudar({ busca: this.busca.value }));
    this.busca.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.code === 'Escape' && this.busca.value) { this.busca.value = ''; this.mudar({ busca: '' }); }
      if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'NumpadEnter') this.busca.blur();
    });
    this.contador = el('span', 'sc-cnt');
    fx.append(tipos, el('div', 'sc-sep'), outros, this.busca, this.contador);
    this.grade = el('div', 'sc-grade');
    this.variacoes = new VariacoesC(fichas, retratos);
    this.variacoes.aoEscolher = (lado, id) => this.aoEscolher(lado, id);
    this.montar();
    this.raiz.append(fx, this.grade, this.variacoes.raiz);
    this.atualizar();
  }

  /** claude---(variacoes-grade) Refaz os cartões: um por bey (soltas) ou um por besta (agrupadas), e o ALEATÓRIO no fim. */
  private montar(): void {
    this.cartoes.length = 0; this.porBey.clear();
    this.grade.replaceChildren(...(this.agrupadas ? this.grupos : soltas(this.grupos)).map((g) => this.novoCartao(g)), this.cartaoAleatorio());
  }

  /** claude---(variacoes-grade) Lê a opção da J (Soltas × Agrupadas) e, se mudou, refaz só os cartões (filtros, busca e 1P/2P ficam). A tela chama ao abrir,
   *  a cada desenho e quando o mouse ou o foco voltam. */
  conferir(): void {
    const on = this.lerAgrupadas?.() ?? false;
    if (on === this.agrupadas) return;
    this.agrupadas = on;
    this.variacoes.fechar();
    this.montar();
    this.atualizar();
    for (const k of [0, 1] as const) this.porBey.get(this.par[k])?.el.scrollIntoView({ block: 'nearest' });
  }
  get emGrupos(): boolean { return this.agrupadas; }

  /** A tecla `/` põe o cursor na busca. */
  focarBusca(): void { this.busca.focus(); this.busca.select(); }

  /** Os beys que passam nos filtros e na busca (todas as variações), na ordem alfabética dos ids: é o que o ALEATÓRIO sorteia. */
  visiveis(): string[] { return filtrarBeys(this.ids, this.fichas, this.filtro); }

  /** O bey que o teclado escolhe ao andar `passo` cartões a partir do bey `id` (o rosto do cartão vizinho); o mesmo `id` se não há cartão ali. */
  vizinho(id: string, passo: number): string {
    const v = this.cartoes.filter((c) => c.passam.length > 0), i = v.findIndex((c) => c.grupo.ids.includes(id));
    return v[Math.min(v.length - 1, Math.max(0, (i < 0 ? 0 : i) + passo))]?.rosto ?? id;
  }

  /** Abre o dropdown das variações do grupo do bey `id` para o `lado` (tecla V). Num grupo de um bey só, não há o que abrir. */
  abrirVariacoes(lado: 0 | 1, id: string): void {
    const c = this.porBey.get(id);
    if (c && c.passam.length > 1) this.abrirGrupo(c, lado, id);
  }

  tecla(e: KeyboardEvent): boolean { return this.variacoes.tecla(e); }
  fecharVariacoes(): void { this.variacoes.fechar(); }

  private abrirGrupo(c: Cartao, lado: 0 | 1, atual: string): void {
    this.variacoes.abrir(c.el, this.raiz, c.grupo.nome, c.passam, atual, lado);
  }

  private mudar(parte: Partial<{ -readonly [K in keyof FiltroC]: FiltroC[K] }>): void { this.filtro = { ...this.filtro, ...parte }; this.atualizar(); }

  private alternar(k: Alternavel): void {
    const f = this.filtro;
    if (k === 'giro:direita' || k === 'giro:esquerda') this.mudar({ giro: f.giro === k.slice(5) ? null : (k.slice(5) as 'direita' | 'esquerda') });
    else this.mudar({ [k]: !f[k] });
  }

  private atualizar(): void {
    const f = this.filtro, ok = new Set(this.visiveis());
    for (const c of this.cartoes) {
      c.passam = c.grupo.ids.filter((id) => ok.has(id));
      const rosto = rostoDoGrupo(c.grupo, ok, this.par);
      c.el.style.display = rosto === undefined ? 'none' : '';
      if (rosto !== undefined) this.desenhar(c, rosto);
      classe(c.el, 's1', c.grupo.ids.includes(this.par[0])); classe(c.el, 's2', c.grupo.ids.includes(this.par[1]));
    }
    for (const [t] of TIPOS) classe(this.botoes.get(`tipo:${t}`)!, 'on', f.tipo === t);
    for (const [k] of TOGGLES) classe(this.botoes.get(k)!, 'on', k.startsWith('giro:') ? f.giro === k.slice(5) : f[k as 'quatroD' | 'modos' | 'combos']);
    texto(this.contador, `${ok.size} de ${this.ids.length} beys`);
  }

  /** O cartão passa a mostrar o bey `id` (só mexe no DOM se mudou) e o número de variações. */
  private desenhar(c: Cartao, id: string): void {
    const f = this.fichas.get(id)!;
    if (c.rosto !== id) {
      c.rosto = id;
      c.el.querySelector('img')!.src = this.retratos.url(id);
      c.el.querySelector('b')!.textContent = f.nome;
      c.el.querySelector('i')!.textContent = `${f.combo || '—'} · ${num(f.massaG)} g`;
      c.el.querySelector('.sc-faixa')!.className = `sc-faixa ${f.tipo}`;
      c.el.querySelector('.of')?.remove();
      if (ehComboDoDono(id)) c.el.insertAdjacentHTML('beforeend', '<span class="of">OFICINA</span>');
    }
    const mais = c.el.querySelector<HTMLElement>('.n')!;
    texto(mais, String(c.passam.length)); mais.style.display = c.passam.length > 1 ? '' : 'none';
    c.el.title = c.passam.length > 1 ? `${c.grupo.nome} · ${c.passam.length} variações (clique para escolher)`
      : `${f.nome} ${f.combo} · giro à ${f.sentido} · ${num(f.massaG)} g`;
  }

  marcar(par: readonly [string, string]): void {
    const antes = this.par;
    this.par = par;
    this.atualizar();
    for (const k of [0, 1] as const) if (par[k] !== antes[k]) this.porBey.get(par[k])?.el.scrollIntoView({ block: 'nearest' });
  }

  /** A foto do .glb chegou: troca o retrato do cartão (e do dropdown, que se refaz ao abrir). */
  atualizarFoto(id: string): void {
    const c = this.porBey.get(id);
    if (c && c.rosto === id) c.el.querySelector('img')!.src = this.retratos.url(id);
  }

  private botao(chave: string, rotulo: string, f: () => void): HTMLDivElement {
    const b = el('div', '', rotulo);
    b.addEventListener('click', f);
    this.botoes.set(chave, b);
    return b;
  }

  private novoCartao(g: Grupo): HTMLDivElement {
    const e = el('div', 'sc-card');
    e.innerHTML = '<s class="sc-faixa"></s><u class="cur c1">1P</u><u class="cur c2">2P</u><div class="sc-ft"><img alt=""></div>'
      + '<b></b><i></i><span class="n"></span>';
    const c: Cartao = { el: e, grupo: g, rosto: '', passam: [...g.ids] };
    this.cartoes.push(c);
    for (const id of g.ids) this.porBey.set(id, c);
    const lado = (l: 0 | 1): void => {
      this.busca.blur();
      if (c.passam.length > 1) this.abrirGrupo(c, l, rostoDoGrupo(g, new Set(c.passam), this.par) ?? c.rosto);
      else this.aoEscolher(l, c.rosto);
    };
    e.addEventListener('click', () => lado(0));
    e.addEventListener('contextmenu', (ev) => { ev.preventDefault(); lado(1); });
    return e;
  }

  private cartaoAleatorio(): HTMLDivElement {
    const c = el('div', 'sc-card aleatorio');
    c.innerHTML = '<div>ALEATÓRIO<div class="q">?</div><kbd>Q</kbd> 1P · <kbd>P</kbd> 2P</div>';
    c.addEventListener('click', () => this.aoEscolher(0, ALEATORIO));
    c.addEventListener('contextmenu', (e) => { e.preventDefault(); this.aoEscolher(1, ALEATORIO); });
    return c;
  }
}
