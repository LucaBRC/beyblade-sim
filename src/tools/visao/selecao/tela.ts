// claude---(selecao-hud)
// A tela de seleção (mockup selecao-a, com a comparação Tab da C e o rodapé da E): estado do par, do estádio e dos
// modos, teclado e mouse. Produz um par de `Escolha` (escolha.ts) e o estádio; quem lança é a interface da batalha.
import type { Dados } from '../../../content/carregar.ts';
import type { AjusteAtributos } from '../../../content/ajuste-atributos.ts'; // claude---(selecao-atributos)
import { compilarBey } from '../../../content/compilar-bey.ts';
import { proximoEstadio } from '../ciclo-estadio.ts';
import { marcasDeTroca } from '../hud/marcas.ts';
import type { ModosDaBatalha } from '../modos-visao.ts';
import { atributosDaFicha } from './atributos.ts'; // claude---(selecao-atributos)
import type { AcaoAtributo, Atributo } from './ajuste.ts'; // claude---(painel-j)
import { Comparacao } from './comparacao.ts';
import { el, encaixar } from './dom.ts';
import { escolhaDoBey } from './escolha.ts';
import type { Escolha } from './escolha.ts';
import { fichaDoBey } from './ficha.ts';
import type { Ficha } from './ficha.ts';
import { ALEATORIO, Grade } from './grade.ts';
import { origemDaRevanche, trocarLados } from './historico.ts';
import { ehCombo } from '../oficina/combos-no-jogo.ts'; // claude---(consertos-pequenos)
import type { Historico, Partida } from './historico.ts';
import { PainelJogador } from './lado.ts';
import { Retratos } from './retratos.ts';
import { Rodape } from './rodape.ts';

export interface LigacaoSelecao {
  readonly dados: Dados;
  /** ids em ordem alfabética: a ordem da grade e das teclas 1–9 */
  readonly ids: readonly string[];
  /** bb10 e os laboratórios, na ordem da tecla E */
  readonly estadios: readonly string[];
  readonly modos: ModosDaBatalha;
  readonly historico: Historico;
  /** claude---(selecao-atributos) o ajuste do dono em vigor (o mesmo que vai para a batalha); ausente = o medido */
  readonly ajuste?: () => AjusteAtributos | undefined;
  /** claude---(painel-j) − / + / padrão de um atributo do bey (ajuste.ts); a tela redesenha depois */
  readonly ajustar?: (id: string, modo: string | undefined, chave: Atributo, acao: AcaoAtributo) => void;
  /** LANÇAR: o par [1P, 2P] e o estádio */
  confirmar(par: readonly [Escolha, Escolha], estadio: string): void;
  /** Esc: volta à batalha sem lançar */
  fechar(): void;
  /** claude---(consertos-pequenos) mostra um aviso ao dono (revanche com combo apagado); ausente = só o console */
  readonly avisar?: (texto: string) => void;
  /** claude---(oficina-tela) tecla O / botão Oficina; ausente = a Oficina desligada (nem tecla nem botão) */
  readonly abrirOficina?: () => void;
}

const COLUNAS = 8; // claude---(selecao-46) igual ao repeat(8,1fr) da .grade

export class TelaSelecao {
  readonly raiz: HTMLDivElement;
  readonly fichas: ReadonlyMap<string, Ficha>;
  readonly retratos: Retratos;
  private readonly l: LigacaoSelecao;
  private readonly palco: HTMLDivElement;
  private readonly grade: Grade;
  private readonly lados: [PainelJogador, PainelJogador];
  private readonly comp: Comparacao;
  private readonly rodape: Rodape;
  private par: [string, string];
  private estadio = 'bb10';

  constructor(l: LigacaoSelecao) {
    this.l = l;
    this.fichas = new Map(l.ids.map((id) => [id, fichaDoBey(l.dados, id)]));
    this.retratos = new Retratos(this.fichas);
    this.par = [l.ids[0]!, l.ids[Math.min(1, l.ids.length - 1)]!];
    this.grade = new Grade(l.ids, this.fichas, this.retratos);
    this.grade.aoEscolher = (lado, id) => this.escolher(lado, id);
    this.grade.aoFiltro = (f) => this.grade.definirFiltro(f);
    this.lados = [new PainelJogador(0), new PainelJogador(1)];
    this.lados.forEach((p, lado) => {
      p.aoModo = (i) => this.escolherModo(lado as 0 | 1, i);
      // claude---(painel-j)
      p.aoAtributo = (chave, acao) => { l.ajustar?.(this.par[lado as 0 | 1], l.modos.para(this.par)[lado as 0 | 1], chave, acao); this.redesenhar(); };
    });
    this.comp = new Comparacao(this.fichas.values());
    this.rodape = new Rodape(l.estadios, {
      estadio: (id) => { this.estadio = id; this.redesenhar(); },
      revanche: () => { const r = l.historico.revanche(); if (r) this.repetir(r); },
      trocarLados: () => { this.par = trocarLados(this.par); this.redesenhar(); },
      partida: (p) => this.repetir(p),
      lancar: () => this.lancar(),
      ...(l.abrirOficina ? { oficina: l.abrirOficina } : {}), // claude---(oficina-tela)
    });
    this.rodape.usarNomes((id) => this.fichas.get(id)?.nome ?? id);
    this.retratos.aoMudar = (id) => { this.grade.atualizarFoto(id); this.redesenhar(); };
    const topo = el('div', 'sel-topo');
    topo.innerHTML = `<h1>ESCOLHA SEU BEYBLADE</h1><div class="sub">METAL FIGHT · ${l.ids.length} BEYS · ${l.estadios.length} ESTÁDIOS</div>
      <div class="teclas"><kbd>Tab</kbd> compara 1P × 2P · <kbd>Enter</kbd> lança<br><kbd>1–9</kbd> 1P · <kbd>Shift</kbd>+<kbd>1–9</kbd> 2P · <kbd>Esc</kbd> volta</div>`;
    this.palco = el('div', 'sel-palco');
    this.palco.append(topo, this.lados[0].raiz, this.grade.raiz, this.comp.raiz, this.lados[1].raiz, this.rodape.raiz);
    this.raiz = el('div');
    this.raiz.id = 'selecao';
    this.raiz.append(this.palco);
    this.raiz.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('resize', () => encaixar(this.palco));
  }

  get aberta(): boolean { return this.raiz.classList.contains('aberta'); }

  abrir(par: readonly [string, string], estadio: string, comparar = false): void {
    this.par = [par[0], par[1]];
    this.estadio = estadio;
    this.raiz.classList.add('aberta');
    encaixar(this.palco);
    this.retratos.fotografar();
    this.comp.alternar(comparar);
    this.redesenhar();
  }

  fechar(): void { this.raiz.classList.remove('aberta'); this.comp.alternar(false); }

  /** Teclado com a tela aberta (a interface da batalha encaminha tudo para cá). */
  tecla(e: KeyboardEvent): void {
    const c = e.code, lado: 0 | 1 = e.shiftKey ? 1 : 0;
    const mover: Readonly<Record<string, [0 | 1, number]>> = {
      KeyA: [0, -1], KeyD: [0, 1], KeyW: [0, -COLUNAS], KeyS: [0, COLUNAS],
      ArrowLeft: [1, -1], ArrowRight: [1, 1], ArrowUp: [1, -COLUNAS], ArrowDown: [1, COLUNAS],
    };
    if (mover[c]) this.mover(...mover[c]);
    else if (/^Digit[1-9]$/.test(c) && Number(c.slice(5)) <= this.l.ids.length) this.escolher(lado, this.l.ids[Number(c.slice(5)) - 1]!);
    else if (c === 'KeyQ' || c === 'KeyP') this.escolher(c === 'KeyQ' ? 0 : 1, ALEATORIO);
    else if (c === 'Tab') { this.comp.alternar(); this.redesenhar(); }
    else if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space') this.lancar();
    else if (c === 'KeyR') { const r = this.l.historico.revanche(); if (r) this.repetir(r); }
    else if (c === 'KeyX') { this.par = trocarLados(this.par); this.redesenhar(); }
    else if (c === 'KeyK') { this.l.modos.ciclar(lado, this.l.dados, this.par[lado]); this.redesenhar(); }
    else if (c === 'KeyE') { this.estadio = proximoEstadio(this.estadio, this.l.estadios.filter((x) => x !== 'bb10')); this.redesenhar(); }
    else if (c === 'Escape') this.l.fechar();
    else if (c === 'KeyO' && this.l.abrirOficina) this.l.abrirOficina(); // claude---(oficina-tela)
  }

  /** O nome do modo de cada lado ('' sem modos) para o par da tela. */
  nomesDosModos(): [string, string] { return this.l.modos.nomes(this.l.dados, this.par); }

  private escolher(lado: 0 | 1, id: string): void {
    const ids = this.grade.visiveis();
    this.par[lado] = id === ALEATORIO ? ids[Math.floor(Math.random() * ids.length)] ?? this.par[lado] : id;
    this.redesenhar();
  }

  private mover(lado: 0 | 1, passo: number): void {
    const v = this.grade.visiveis();
    const i = Math.max(0, v.indexOf(this.par[lado]));
    this.escolher(lado, v[Math.min(v.length - 1, Math.max(0, i + passo))] ?? this.par[lado]);
  }

  /** Clique no modo `i` do painel: cicla o K até ele (o estado dos modos é o mesmo da batalha). */
  private escolherModo(lado: 0 | 1, i: number): void {
    const modos = this.l.dados.beys.get(this.par[lado])?.modos ?? [];
    for (let n = 0; n < modos.length && this.indiceDoModo(lado) !== i; n++) this.l.modos.ciclar(lado, this.l.dados, this.par[lado]);
    this.redesenhar();
  }

  private indiceDoModo(lado: 0 | 1): number {
    const atual = this.l.modos.para(this.par)[lado];
    return Math.max(0, (this.l.dados.beys.get(this.par[lado])?.modos ?? []).findIndex((m) => m.id === atual));
  }

  private repetir(p: Pick<Partida, 'escolhas' | 'estadio'>): void {
    // claude---(consertos-pequenos) combo apagado depois da partida: cai no bey de fábrica com aviso, em vez de estourar em escolhaDoBey
    const fabrica = this.l.ids.filter((id) => !ehCombo(id)), dados = this.l.dados;
    const r = p.escolhas.map((e) => origemDaRevanche(e, (id) => dados.beys.has(id), fabrica, (id) => dados.beys.get(id)?.pecas));
    for (const x of r) if (x!.aviso) { console.warn(x!.aviso); this.l.avisar?.(x!.aviso); }
    this.par = [r[0]!.id, r[1]!.id];
    this.estadio = p.estadio;
    this.lancar();
  }

  private lancar(): void {
    this.l.confirmar([escolhaDoBey(this.l.dados, this.par[0]), escolhaDoBey(this.l.dados, this.par[1])], this.estadio);
  }

  /** A ficha com a troca de ponta do modo escolhido (o X:D no Ultimate Balance troca; nos outros modos, não). */
  private fichaNoModo(lado: 0 | 1): Ficha {
    const f = this.fichas.get(this.par[lado])!;
    const modo = this.l.modos.para(this.par)[lado];
    return modo === undefined ? f : { ...f, trocaRpm: marcasDeTroca(compilarBey(f.id, this.l.dados, modo)) };
  }

  private redesenhar(): void {
    const [a, b] = [this.fichaNoModo(0), this.fichaNoModo(1)];
    // claude---(selecao-atributos) ATK/DEF/STA no modo de cada lado e com o ajuste: trocar o modo troca os números
    const modos = this.l.modos.para(this.par), ajuste = this.l.ajuste?.();
    const atr = [atributosDaFicha(this.l.dados, a.id, modos[0], ajuste), atributosDaFicha(this.l.dados, b.id, modos[1], ajuste)] as const;
    this.lados[0].mostrar(a, this.retratos.url(a.id), this.indiceDoModo(0), atr[0]);
    this.lados[1].mostrar(b, this.retratos.url(b.id), this.indiceDoModo(1), atr[1]);
    this.grade.marcar(this.par);
    if (this.comp.aberta) this.comp.mostrar(a, b, this.retratos, this.nomesDosModos(), atr);
    this.rodape.mostrar(this.estadio, this.l.historico.lista);
  }
}
