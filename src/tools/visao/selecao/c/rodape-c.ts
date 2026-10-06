// claude---(selecao-c)
// O rodapé do layout C: revanche e trocar lados com a última partida à esquerda; OFICINA e JOGAR sempre à vista à direita. Só desenha e avisa.
import { classe, el } from '../dom.ts';
import type { Partida } from '../historico.ts';

export interface AcoesRodapeC {
  revanche(): void;
  trocarLados(): void;
  lancar(): void;
  /** ausente: a Oficina está desligada (o botão fica à vista, apagado) */
  oficina?: () => void;
}

export class RodapeC {
  readonly raiz: HTMLDivElement;
  private readonly btRevanche: HTMLDivElement;
  private readonly ultima: HTMLDivElement;
  private nomes: (id: string) => string = (id) => id;
  private chave = '';

  constructor(a: AcoesRodapeC) {
    this.raiz = el('div', 'sc-rod');
    const bts = el('div', 'botoes'), linha = el('div', 'linha');
    const bt = (html: string, f: () => void): HTMLDivElement => { const b = el('div', 'bt'); b.innerHTML = html; b.addEventListener('click', f); return b; };
    this.btRevanche = bt('⟲ Revanche <kbd>R</kbd>', () => a.revanche());
    linha.append(this.btRevanche, bt('⇄ Trocar lados <kbd>X</kbd>', () => a.trocarLados()));
    this.ultima = el('div', 'ultima');
    bts.append(linha, this.ultima);
    const oficina = el('div', 'oficina');
    oficina.innerHTML = '&#128295; OFICINA<small>montar combo · O</small>';
    if (a.oficina) oficina.addEventListener('click', () => a.oficina?.());
    else { oficina.classList.add('off'); oficina.title = 'a Oficina está desligada (arcade.oficina.ligado)'; }
    const jogar = el('div', 'jogar');
    jogar.innerHTML = 'JOGAR!<small>Enter · os dois escolhidos</small>';
    jogar.addEventListener('click', () => a.lancar());
    this.raiz.append(bts, el('div', 'esp'), oficina, jogar);
  }

  usarNomes(nomes: (id: string) => string): void { this.nomes = nomes; }

  mostrar(partidas: readonly Partida[]): void {
    classe(this.btRevanche, 'off', partidas.length === 0);
    const p = partidas[0];
    const chave = p ? `${p.escolhas[0].origem}|${p.escolhas[1].origem}|${p.resultado}` : '';
    if (chave === this.chave && this.ultima.childElementCount > 0) return;
    this.chave = chave;
    this.ultima.innerHTML = p ? `Última: <b>${this.nomes(p.escolhas[0].origem)} × ${this.nomes(p.escolhas[1].origem)}</b> · ${p.resultado}`
      : '<b>nenhuma partida ainda</b> nesta sessão';
  }
}
