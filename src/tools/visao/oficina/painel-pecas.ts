// claude---(oficina-tela)
// A direita da Oficina (mockup A): a grade das peças do encaixe escolhido (foto, nome e bey de origem; a que não encaixa fica
// cinza com cadeado e o motivo, inteiro no hover) e a aba dos combos salvos (carregar, renomear, apagar). Só desenha e avisa.
import type { PecaDisponivel } from '../../../content/oficina-pecas.ts';
import type { ComboSalvo } from '../../oficina/cliente-combos.ts';
import { classe, el } from '../selecao/dom.ts';

export type Aba = 'pecas' | 'salvos';
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export class PainelPecas {
  readonly raiz: HTMLDivElement;
  aoEscolher: (id: string) => void = () => {};
  aoAba: (a: Aba) => void = () => {};
  aoCarregar: (c: ComboSalvo) => void = () => {};
  aoRenomear: (c: ComboSalvo, nome: string) => void = () => {};
  aoApagar: (c: ComboSalvo) => void = () => {};
  private readonly abas: Record<Aba, HTMLDivElement>;
  private readonly titulo: HTMLDivElement;
  private readonly grade: HTMLDivElement;
  private readonly cartoes = new Map<string, HTMLDivElement>();
  private salvos: readonly ComboSalvo[] = [];
  private apagando: string | null = null;
  private nomeDasPecas: (c: ComboSalvo) => string = (c) => c.id;

  constructor() {
    this.raiz = el('div', 'of-dir');
    const topo = el('div', 'of-abas');
    this.abas = { pecas: el('div', 'on', 'PEÇAS'), salvos: el('div', '', 'SALVOS') };
    for (const a of ['pecas', 'salvos'] as const) { this.abas[a].addEventListener('click', () => this.aoAba(a)); topo.append(this.abas[a]); }
    this.titulo = el('div', 'of-tit');
    this.grade = el('div', 'of-grade');
    this.grade.addEventListener('click', (e) => this.clique(e));
    this.raiz.append(topo, this.titulo, this.grade);
  }

  /** A grade do encaixe; `nomeDe` dá o nome curto e a origem ("Galaxy Pegasus"). */
  mostrarPecas(
    rotulo: string, lista: readonly PecaDisponivel[], atual: string | undefined, nomeDe: (p: PecaDisponivel) => { nome: string; origem: string },
    foto: (id: string) => string | undefined
  ): void {
    this.trocarAba('pecas');
    const livres = lista.filter((p) => !p.bloqueio).length;
    this.titulo.innerHTML = `${esc(rotulo)} <small>${livres} de ${lista.length} encaixam · clique escolhe · <kbd>A</kbd>/<kbd>D</kbd></small>`;
    this.cartoes.clear();
    this.grade.innerHTML = '';
    for (const p of lista) {
      const n = nomeDe(p), c = el('div', `of-peca${p.bloqueio ? ' bloq' : ''}${p.id === atual ? ' sel' : ''}${p.aviso ? ' aviso' : ''}`);
      c.dataset['id'] = p.id;
      c.title = p.bloqueio ? `${n.nome}: não encaixa\n${p.bloqueio.completo}` : `${n.nome} (${n.origem})${p.aviso ? `\naviso: ${p.aviso}` : ''}`;
      const url = foto(p.id);
      c.innerHTML = `<div class="ft">${url ? `<img alt="" src="${url}">` : '<i class="disco"></i>'}</div><b>${esc(n.nome)}</b><span>${esc(n.origem)}</span>`
        + (p.bloqueio ? `<div class="cad">&#128274;<em>${esc(p.bloqueio.curto)}</em></div>` : '');
      this.cartoes.set(p.id, c);
      this.grade.append(c);
    }
  }

  atualizarFoto(id: string, url: string | null): void {
    const ft = this.cartoes.get(id)?.querySelector('.ft');
    if (ft && url) ft.innerHTML = `<img alt="" src="${url}">`;
  }

  mostrarSalvos(combos: readonly ComboSalvo[], nomeDasPecas: (c: ComboSalvo) => string): void {
    this.trocarAba('salvos');
    this.salvos = combos;
    this.nomeDasPecas = nomeDasPecas;
    this.titulo.innerHTML = `Combos salvos <small>${combos.length} · aparecem na seleção com a marca OFICINA</small>`;
    this.cartoes.clear();
    this.grade.innerHTML = combos.length === 0 ? '<div class="of-vazio">nenhum combo salvo ainda: monte um e clique em Salvar combo</div>'
      : combos.map((c, i) => `<div class="of-salvo" data-i="${i}"><b>${esc(c.nome)}</b><span>${esc(nomeDasPecas(c))}</span>
        <div class="bts"><button data-acao="carregar">carregar</button><button data-acao="renomear">renomear</button>
        <button data-acao="apagar" class="${this.apagando === c.id ? 'conf' : ''}">${
  this.apagando === c.id ? 'apagar mesmo?' : 'apagar'
}</button></div></div>`).join('');
  }

  private trocarAba(a: Aba): void { for (const k of ['pecas', 'salvos'] as const) classe(this.abas[k], 'on', k === a); }

  private clique(e: MouseEvent): void {
    const alvo = e.target as HTMLElement;
    const peca = alvo.closest<HTMLElement>('.of-peca');
    if (peca && !peca.classList.contains('bloq')) { this.aoEscolher(peca.dataset['id']!); return; }
    const linha = alvo.closest<HTMLElement>('.of-salvo'), acao = alvo.closest<HTMLElement>('button')?.dataset['acao'];
    const c = linha ? this.salvos[Number(linha.dataset['i'])] : undefined;
    if (!c || !acao) return;
    if (acao === 'carregar') this.aoCarregar(c);
    else if (acao === 'renomear') { // o Enter chega como 'confirmar' (a interface segura as teclas na captura: tela-oficina.ts)
      const b = linha!.querySelector('b')!;
      b.innerHTML = `<input class="of-nome" maxlength="40" value="${esc(c.nome)}">`;
      const inp = b.querySelector('input')!;
      inp.focus(); inp.select();
      inp.addEventListener('confirmar', () => this.aoRenomear(c, inp.value));
    } else if (acao === 'apagar') {
      if (this.apagando === c.id) { this.apagando = null; this.aoApagar(c); } else { this.apagando = c.id; this.mostrarSalvos(this.salvos, this.nomeDasPecas); }
    }
  }
}
