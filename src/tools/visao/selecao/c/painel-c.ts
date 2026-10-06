// claude---(selecao-c)
// O painel de um jogador no topo do layout C: o bey inteiro em 3D girando (o canvas é do Giro3D), massa, nome, tipo, giro, ATK/DEF/STA com − +,
// peças e modos. O canvas e a massa ficam; o texto ao lado se refaz só quando a escolha, o modo ou os números mudam.
import { chaveAtributos, htmlAtributos } from '../atributos.ts';
import type { AtributosDaFicha } from '../atributos.ts';
import { classe, el } from '../dom.ts';
import { NOME_TIPO, num } from '../ficha.ts';
import type { Ficha } from '../ficha.ts';

const LADO = [{ tag: '1P', cor: 'VERMELHO' }, { tag: '2P', cor: 'AZUL' }] as const;

export class PainelC {
  readonly raiz: HTMLDivElement;
  aoModo: (indice: number) => void = () => {};
  aoAtributo: (chave: 'atk' | 'def' | 'sta', acao: 'menos' | 'mais' | 'padrao') => void = () => {};
  private readonly lado: 0 | 1;
  private readonly img: HTMLImageElement;
  private readonly massa: HTMLDivElement;
  private readonly tx: HTMLDivElement;
  private chave = '';
  private id = '';

  constructor(lado: 0 | 1, canvas: HTMLCanvasElement) {
    this.lado = lado;
    this.raiz = el('div', `sc-jog sc-j${lado + 1}`);
    const rt = el('div', 'sc-rt'), foto = el('div', 'sc-foto');
    this.img = el('img', 'sc-sem3d'); this.img.alt = '';
    foto.append(canvas, this.img);
    this.massa = el('div', 'sc-massa');
    rt.append(foto, this.massa);
    this.tx = el('div', 'sc-tx');
    this.raiz.append(rt, this.tx);
    this.tx.addEventListener('click', (e) => {
      const alvo = e.target as HTMLElement;
      const m = alvo.closest<HTMLElement>('[data-modo]');
      if (m) this.aoModo(Number(m.dataset['modo']));
      const a = alvo.closest<HTMLButtonElement>('[data-atr]');
      if (a && !a.disabled) this.aoAtributo(a.dataset['atr'] as 'atk' | 'def' | 'sta', a.dataset['acao'] as 'menos' | 'mais' | 'padrao');
    });
  }

  /** O Giro3D avisa: o modelo deste bey chegou (3D) ou não existe (fica o retrato gerado, parado). */
  definir3d(id: string, ok: boolean): void { if (id === this.id) classe(this.raiz, 'sem3d', !ok); }

  mostrar(f: Ficha, foto: string, modo: number, atr: AtributosDaFicha | null = null): void {
    if (f.id !== this.id) { this.id = f.id; classe(this.raiz, 'sem3d', false); }
    const chave = `${f.id}|${modo}|${f.trocaRpm.join(',')}|${chaveAtributos(atr)}`;
    if (foto !== this.img.getAttribute('src')) this.img.src = foto;
    if (chave === this.chave) return;
    this.chave = chave;
    const l = LADO[this.lado];
    const tag = this.lado === 0 ? `${l.tag}<small>${l.cor} · ESCOLHEU</small>` : `<small>${l.cor} · ESCOLHEU</small>${l.tag}`;
    const chips = [`<span class="chip ${f.tipo}">${NOME_TIPO[f.tipo]}</span>`, `<span class="chip">giro à ${f.sentido}</span>`,
      ...(f.quatroD ? ['<span class="chip">4D</span>'] : []),
      ...(f.trocaRpm.length ? [`<span class="chip" title="troca automática de ponta">⚙ troca &lt; ${f.trocaRpm.join(' e ')} rpm</span>`] : [])];
    if (this.lado === 1) chips.reverse();
    const pecas = f.pecas.map((p) => `<div title="${p.nome === null ? '' : `${num(p.massaG)} g`}"><span>${
      p.rotulo === 'clear wheel' ? 'clear' : p.rotulo === 'metal wheel' ? 'metal' : p.rotulo}</span><span>${p.nome ?? '—'}</span></div>`).join('');
    const botaoModo = (m: string, i: number): string => `<div data-modo="${i}" class="${i === modo ? 'on' : ''}">${m}</div>`;
    const modos = f.modos.length === 0 ? '' : `<div class="sc-modos">${f.modos.map(botaoModo).join('')}</div>`;
    this.massa.innerHTML = `<b>${num(f.massaG)}<small> g</small></b><i>soma das peças · roda ${num(f.alturaDaRodaMm)} mm</i>`;
    this.tx.innerHTML = `<div class="sc-tag">${tag}</div><div class="sc-nome">${f.nome}<span>${f.combo}</span></div><div class="chips">${chips.join('')}</div>`
      + `${htmlAtributos(atr, true)}<div class="sc-pc">${pecas}</div>${modos}`;
  }
}
