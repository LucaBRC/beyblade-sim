// claude---(selecao-hud)
// O rodapé da seleção: estádios (mockup selecao-a), revanche, trocar lados e as últimas partidas da sessão
// (selecao-e) e o LANÇAR. Só desenha e avisa; quem decide é a tela.
import { classe, el } from './dom.ts';
import type { Partida } from './historico.ts';

export interface AcoesRodape {
  estadio(id: string): void;
  revanche(): void;
  trocarLados(): void;
  /** reabre uma partida antiga: mesmo par, mesmo estádio, semente nova */
  partida(p: Partida): void;
  lancar(): void;
  /** claude---(oficina-tela) abre a Oficina (só com o toggle ligado: sem ela, nem o botão) */
  oficina?(): void;
}

// claude---(integra-assets) estádios do acervo sem o prefixo
export const rotuloEstadio = (id: string): string => (id === 'bb10' ? 'BB-10 (real)' : id.replace(/^estadio-/, '').replace('padrao', 'padrão'));

export class Rodape {
  readonly raiz: HTMLDivElement;
  private readonly estadios = new Map<string, HTMLDivElement>();
  private readonly btRevanche: HTMLDivElement;
  private readonly hist: HTMLDivElement;
  private readonly acoes: AcoesRodape;
  private nomes: (id: string) => string = (id) => id;
  private vistas: readonly Partida[] = [];
  private chave = '';

  constructor(estadios: readonly string[], acoes: AcoesRodape) {
    this.acoes = acoes;
    this.raiz = el('div', 'sel-rod');
    const est = el('div', 'est');
    est.innerHTML = '<div class="rot">ESTÁDIO<br><kbd>E</kbd></div>';
    for (const id of estadios) {
      const e = el('div', 'e', rotuloEstadio(id));
      e.addEventListener('click', () => acoes.estadio(id));
      this.estadios.set(id, e);
      est.append(e);
    }
    const part = el('div', 'part');
    const bts = el('div', 'bts');
    this.btRevanche = this.botao(bts, '⟲ Revanche <kbd>R</kbd>', () => acoes.revanche());
    this.botao(bts, '⇄ Trocar lados <kbd>X</kbd>', () => acoes.trocarLados());
    if (acoes.oficina) this.botao(bts, '&#128295; Oficina <kbd>O</kbd>', () => acoes.oficina?.()); // claude---(oficina-tela)
    this.hist = el('div', 'hist');
    this.hist.addEventListener('click', (e) => {
      const i = (e.target as HTMLElement).closest<HTMLElement>('[data-i]')?.dataset['i'];
      const p = i === undefined ? undefined : this.vistas[Number(i)];
      if (p) acoes.partida(p);
    });
    part.append(bts, el('div', 'ult', 'ÚLTIMAS PARTIDAS · clique repete (semente nova)'), this.hist);
    const lancar = el('div', 'lancar');
    lancar.innerHTML = 'LANÇAR!<small>Enter · os dois escolhidos</small>';
    lancar.addEventListener('click', () => acoes.lancar());
    this.raiz.append(est, part, lancar);
  }

  /** `nomes`: id do bey → nome curto, para o histórico. */
  usarNomes(nomes: (id: string) => string): void { this.nomes = nomes; }

  mostrar(estadio: string, partidas: readonly Partida[]): void {
    for (const [id, e] of this.estadios) classe(e, 'on', id === estadio);
    classe(this.btRevanche, 'off', partidas.length === 0);
    const chave = partidas.map((p) => `${p.escolhas[0].origem}|${p.escolhas[1].origem}|${p.estadio}|${p.resultado}`).join(';');
    if (chave === this.chave && this.hist.childElementCount > 0) return;
    this.chave = chave;
    this.vistas = [...partidas];
    this.hist.innerHTML = partidas.length === 0 ? '<div class="vazio">nenhuma ainda nesta sessão</div>'
      : partidas.slice(0, 3).map((p, i) => `<div data-i="${i}"><span style="color:${i === 0 ? '#fff' : ''}">${
        this.nomes(p.escolhas[0].origem)
      } × ${this.nomes(p.escolhas[1].origem)}</span>
        <span>${p.resultado} · ${p.estadio === 'bb10' ? 'BB-10' : p.estadio}</span></div>`).join('');
  }

  private botao(pai: HTMLElement, html: string, f: () => void): HTMLDivElement {
    const b = el('div', 'bt');
    b.innerHTML = html;
    b.addEventListener('click', f);
    pai.append(b);
    return b;
  }
}
