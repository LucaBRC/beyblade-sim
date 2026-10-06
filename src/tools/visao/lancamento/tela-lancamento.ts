// claude---(tela-lancamento)
// A TELA DE LANÇAMENTO do modo Arcade (toggle `arcade.lancador.ligado`, desligado = a partida de sempre, sem barra nem tecla nova).
// Antes do 1º tick de cada rodada, uma barra embaixo da tela: a agulha vai e volta (1,15/s) e UM toque trava; a posição vira a força
// (forcaMin à esquerda, forcaMax à direita) e a rodada anda. Mockup emprestado do beyblade-arena (ui.ts launchBar, game.ts, style.css).
// Teclas: 1P (ou o único humano) ESPAÇO ou clique na barra; 2P NUM 0 ou ENTER (livres: nenhuma tecla da visão usa Numpad0, e o Enter só é da
// seleção e da Oficina, fechadas). A CPU não tem barra: escolhe como sempre. Só a força travada entra no sim (travar.ts → comandos `lancar`, no replay);
// a agulha é tempo de tela. A faixa verde é guia (agulha.ts), sem bônus de física. O main.ts congela a rodada enquanto `aguardando`.
import type { Contexto, Rodada } from '../batalha.ts';
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import type { ArcadeDaBatalha } from '../../../content/compilar-arcade.ts';
import type { ForcaDoLancamento } from '../../../content/compilar-lancador.ts';
import { forcaDaPosicao, guiaDoBey, perfeito, posicaoDaAgulha } from './agulha.ts';
import type { Guia } from './agulha.ts';
import { criarLinha, mostrar } from './linha.ts';
import type { Linha } from './linha.ts';
import { travarForcas } from './travar.ts';

export interface LigacaoTela {
  /** digitando num campo do painel: as teclas não são da barra */
  digitando(e: KeyboardEvent): boolean;
  /** seleção, transição ou Oficina na frente: a barra some e a agulha para */
  bloqueado(): boolean;
  /** pausa do jogador (Espaço pausa a batalha): a agulha para */
  pausado(): boolean;
}

interface Humano { readonly lado: 0 | 1; readonly guia: Guia; readonly linha: Linha; t: number; pos: number; travada: number | null }
interface Partida {
  readonly r: Rodada; readonly ctx: Contexto; readonly lancador: ForcaDoLancamento; readonly ids: readonly [string, string];
  readonly cpu: readonly [boolean, boolean]; readonly humanos: Humano[]
}

/** o 2P larga a agulha em outra fase, para as duas não andarem juntas */
const FASE_DO_SEGUNDO = 0.8;
/** a tecla que abre a rodada (Enter da Oficina, Espaço da seleção) não trava a agulha: sem toque nos primeiros 0,25 s */
const SEM_TOQUE_S = 0.25;
const ROTULOS = ['1P', '2P'] as const;
const TECLAS_2P: readonly string[] = ['Numpad0', 'Enter'];

export class TelaLancamento {
  private readonly l: LigacaoTela;
  private readonly raiz = document.createElement('div');
  private readonly frase = document.createElement('p');
  private readonly perfeito = document.createElement('div');
  private p: Partida | null = null;
  private decorrido = 0;

  constructor(l: LigacaoTela) {
    this.l = l;
    this.raiz.className = 'lc';
    this.perfeito.className = 'lc-perfeito';
    document.body.append(this.raiz, this.perfeito);
    window.addEventListener('keydown', (e) => this.tecla(e), true); // captura: antes do Espaço que pausa
  }

  /** a rodada espera o toque: o main.ts não anda o sim enquanto isto for true */
  get aguardando(): boolean { return this.p !== null; }

  /** Chamar a cada lançamento (rodada nova, ainda no tick 0). `arcade`: a camada da rodada (undefined = a de data/). `vale` false: replay. */
  aoLancar(
    r: Rodada, ctx: Contexto, arcade: ArcadeDaBatalha | undefined, ids: readonly [string, string], cpu: readonly [boolean, boolean], vale: boolean
  ): void {
    this.fechar();
    const lancador = (arcade ?? compilarArcade(ctx.dados)).lancador; // só existe com o toggle ligado (e fora do Realista e da física pura)
    const lados = ([0, 1] as const).filter((i) => !cpu[i]);
    if (!vale || !lancador?.ligado || lados.length === 0 || r.mundo.tick !== 0) return;
    const dois = lados.length === 2;
    const humanos: Humano[] = lados.map((lado, k) => {
      const guia = guiaDoBey(ctx.dados.beys.get(ids[lado])?.tipo ?? 'equilibrio');
      const linha = criarLinha(lado, dois ? ROTULOS[lado] : null, guia);
      linha.raiz.addEventListener('pointerdown', (e) => { e.preventDefault(); this.travar(humanos[k]!); });
      return { lado, guia, linha, t: k === 1 ? FASE_DO_SEGUNDO : 0, pos: 0, travada: null };
    });
    // cópia: a tecla Y muda o array do 1P/2P com a barra aberta, e a força da CPU não pode mudar
    this.p = { r, ctx, lancador, ids, cpu: [cpu[0], cpu[1]], humanos };
    this.decorrido = 0;
    this.frase.innerHTML = dois ? '1P <kbd>ESPAÇO</kbd> · 2P <kbd>NUM 0</kbd> ou <kbd>ENTER</kbd>' : 'Toque <kbd>ESPAÇO</kbd> uma vez para lançar';
    this.raiz.replaceChildren(...humanos.map((h) => h.linha.raiz), this.frase);
    for (const h of humanos) this.atualizar(h);
  }

  /** a cada quadro de tela, `dt` em s reais (a agulha não anda com a seleção na frente nem na pausa) */
  quadro(dt: number): void {
    const p = this.p;
    this.raiz.classList.toggle('on', p !== null && !this.l.bloqueado());
    if (!p || this.l.bloqueado() || this.l.pausado()) return;
    this.decorrido += dt;
    for (const h of p.humanos) if (h.travada === null) { h.t += dt; h.pos = posicaoDaAgulha(h.t); this.atualizar(h); }
  }

  private atualizar(h: Humano): void {
    const l = this.p!.lancador;
    mostrar(h.linha, h.pos, forcaDaPosicao(h.pos, l.min, l.max), h.travada !== null);
  }

  private fechar(): void { this.p = null; this.raiz.classList.remove('on'); }

  /** Trava a agulha do lado; com todos os humanos travados, a força entra na rodada e ela anda. */
  private travar(h: Humano): void {
    const p = this.p;
    if (!p || h.travada !== null || this.l.bloqueado() || this.l.pausado() || this.decorrido < SEM_TOQUE_S) return;
    h.travada = h.pos;
    this.atualizar(h);
    if (perfeito(h.pos, h.guia)) this.piscar(p.humanos.length === 2 ? ROTULOS[h.lado] : '');
    if (p.humanos.some((x) => x.travada === null)) return;
    const escolhidas: [number | undefined, number | undefined] = [undefined, undefined];
    for (const x of p.humanos) escolhidas[x.lado] = forcaDaPosicao(x.travada!, p.lancador.min, p.lancador.max);
    this.fechar();
    travarForcas(p.r, p.ctx, p.lancador, p.ids, p.cpu, escolhidas);
  }

  /** o "PERFEITO" por um instante (a animação do CSS reinicia a cada um) */
  private piscar(lado: string): void {
    this.perfeito.innerHTML = `<span>PERFEITO</span>${lado ? `<small>${lado}</small>` : ''}`;
    this.perfeito.classList.remove('on');
    void this.perfeito.offsetWidth;
    this.perfeito.classList.add('on');
  }

  private tecla(e: KeyboardEvent): void {
    const p = this.p;
    if (!p || e.ctrlKey || e.metaKey || e.altKey || this.l.bloqueado() || this.l.pausado() || this.l.digitando(e)) return;
    const livres = p.humanos.filter((h) => h.travada === null);
    const alvo = e.code === 'Space' ? p.humanos[0] : p.humanos.length === 2 && TECLAS_2P.includes(e.code) ? p.humanos[1] : undefined;
    if (!alvo) return;
    e.preventDefault(); e.stopImmediatePropagation(); // o mesmo Espaço não pausa a batalha
    if (!e.repeat && livres.includes(alvo)) this.travar(alvo);
  }
}
