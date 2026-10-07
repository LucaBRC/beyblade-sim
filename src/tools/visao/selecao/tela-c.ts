// claude---(selecao-c)
// A tela de seleção (layout C, mockup selecao-C-duelo, aprovado em 06-10-2026; única desde que o dono aposentou a de antes): 1P e 2P em cima com o
// bey inteiro em 3D, o estádio no medalhão entre os dois, filtros e busca, grade larga de 12 colunas, OFICINA e JOGAR sempre à vista. Estado do par,
// do estádio e dos modos, teclado e mouse; produz um par de `Escolha` (escolha.ts) e o estádio; quem lança é a interface da batalha.
import { compilarPontaDoBey } from '../../../content/compilar-bey.ts'; // claude---(desempenho-boot)
import { proximoEstadio } from '../ciclo-estadio.ts';
import { marcasDeTroca } from '../hud/marcas.ts';
import { ehCombo } from '../oficina/combos-no-jogo.ts';
import { atributosDaFicha } from './atributos.ts';
import { Comparacao } from './comparacao.ts';
import { Vista3dDaComparacao } from './comparacao-3d.ts'; // claude---(comparacao-3d)
import { EstadioC } from './c/estadio-c.ts';
import { GradeC } from './c/grade-c.ts';
import { agruparPorLinhagem } from './c/grupos-c.ts';
import { Giro3D } from './c/giro-3d.ts';
import { PainelC } from './c/painel-c.ts';
import { RodapeC } from './c/rodape-c.ts';
import { el, encaixar } from './dom.ts';
import { ALEATORIO, escolhaDoBey } from './escolha.ts';
import { fichaDoBey } from './ficha.ts';
import type { Ficha } from './ficha.ts';
import { origemDaRevanche, trocarLados } from './historico.ts';
import type { Partida } from './historico.ts';
import { Retratos } from './retratos.ts';
import type { LigacaoSelecao } from './ligacao.ts';
import { botaoConfiguracoes, DICA_TECLAS } from './topo.ts'; // claude---(selecao-teclas)
import { PaletaDaTela } from './paleta.ts'; // claude---(ux-efeitos)

const COLUNAS = 12; // igual ao repeat(12, 1fr) da .sc-grade
const FOLGA_RETRATO = 1.1; // o bey inteiro no quadrado da grade, com margem (fotos-beys.ts)

export class TelaSelecaoC {
  readonly raiz: HTMLDivElement;
  readonly fichas: ReadonlyMap<string, Ficha>;
  readonly retratos: Retratos;
  readonly paleta: PaletaDaTela; // claude---(ux-efeitos) a tecla C e o botão trocam as cores na hora e guardam a escolha
  private readonly palco: HTMLDivElement;
  private readonly grade: GradeC;
  private readonly lados: [PainelC, PainelC];
  private readonly giro = new Giro3D();
  private readonly estadios: EstadioC;
  private readonly comp: Comparacao;
  private readonly rodape: RodapeC;
  private par: [string, string];
  private estadio = 'bb10';

  private readonly l: LigacaoSelecao;

  constructor(l: LigacaoSelecao, paleta = 1) {
    this.l = l;
    this.fichas = new Map(l.ids.map((id) => [id, fichaDoBey(l.dados, id)]));
    this.retratos = new Retratos(this.fichas, FOLGA_RETRATO);
    this.par = [l.ids[0]!, l.ids[Math.min(1, l.ids.length - 1)]!];
    const grupos = agruparPorLinhagem(l.ids, (id) => ({ face: l.dados.beys.get(id)?.pecas.face, nome: this.fichas.get(id)?.nome ?? id }));
    this.grade = new GradeC(l.ids, this.fichas, this.retratos, grupos, l.variacoesAgrupadas); // claude---(variacoes-grade)
    this.grade.aoEscolher = (lado, id) => this.escolher(lado, id);
    this.lados = [new PainelC(0, this.giro.canvases[0]), new PainelC(1, this.giro.canvases[1])];
    this.giro.aoPronto = (lado, id, ok) => this.lados[lado].definir3d(id, ok);
    this.lados.forEach((p, lado) => {
      p.aoModo = (i) => this.escolherModo(lado as 0 | 1, i);
      p.aoAtributo = (chave, acao) => { l.ajustar?.(this.par[lado as 0 | 1], l.modos.para(this.par)[lado as 0 | 1], chave, acao); this.redesenhar(); };
    });
    this.estadios = new EstadioC(l.estadios);
    this.estadios.aoEscolher = (id) => { this.estadio = id; this.redesenhar(); };
    this.estadios.aoPasso = (p) => this.passarEstadio(p);
    // claude---(comparacao-3d) a vista 3D da comparação divide o renderer e o Modelos do Giro3D do topo
    this.comp = new Comparacao(this.fichas.values(), new Vista3dDaComparacao(l.comparacao3d ?? (() => false), this.giro.vistaDeLado));
    this.rodape = new RodapeC({
      revanche: () => { const r = l.historico.revanche(); if (r) this.repetir(r); },
      trocarLados: () => { this.par = trocarLados(this.par); this.redesenhar(); },
      lancar: () => this.lancar(),
      ...(l.abrirOficina ? { oficina: l.abrirOficina } : {}),
    });
    this.rodape.usarNomes((id) => this.fichas.get(id)?.nome ?? id);
    this.retratos.aoMudar = (id) => { this.grade.atualizarFoto(id); this.redesenhar(); };
    this.paleta = new PaletaDaTela(paleta, l.trocarPaleta, (n) => { this.raiz.dataset['paleta'] = String(n); }); // claude---(ux-efeitos)
    const topo = el('div', 'sc-topo');
    topo.innerHTML = `<h1>ESCOLHA SEU BEYBLADE</h1><div class="sub">METAL FIGHT · ${l.ids.length} BEYS · ${l.estadios.length} ESTÁDIOS</div>
      <div class="teclas">${DICA_TECLAS}</div>`; // claude---(selecao-teclas)
    topo.append(botaoConfiguracoes(), this.paleta.botao); // claude---(selecao-teclas) claude---(ux-efeitos)
    this.palco = el('div', 'sel-palco');
    this.palco.append(topo, this.lados[0].raiz, this.estadios.medalhao, this.lados[1].raiz, this.grade.raiz, this.comp.raiz, this.rodape.raiz,
      this.estadios.janela);
    this.raiz = el('div', 'sel-c'); this.raiz.id = 'selecao';
    this.raiz.dataset['paleta'] = String(paleta);
    this.raiz.append(this.palco);
    this.raiz.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('resize', () => encaixar(this.palco));
    // claude---(variacoes-grade)
    this.aplicarVariacoes();
    this.raiz.addEventListener('pointerenter', () => this.aplicarVariacoes());
    window.addEventListener('focus', () => this.aplicarVariacoes());
  }

  /** claude---(variacoes-grade) a opção da J (Soltas × Agrupadas) vale na hora: confere ao abrir, a cada desenho e quando o mouse ou o foco voltam à tela */
  private aplicarVariacoes(): void {
    this.grade.conferir();
    this.raiz.dataset['variacoes'] = this.grade.emGrupos ? 'agrupadas' : 'soltas'; // o CSS esconde "V variações" da dica quando a tecla não faz nada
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
    this.giro.iniciar();
  }

  fechar(): void { this.raiz.classList.remove('aberta'); this.comp.alternar(false); this.estadios.fechar(); this.grade.fecharVariacoes(); this.giro.parar(); }

  /** Teclado com a tela aberta (a interface da batalha encaminha tudo para cá): `/` foca a busca. */
  tecla(e: KeyboardEvent): void {
    if (this.estadios.tecla(e) || this.grade.tecla(e) || this.paleta.tecla(e)) return; // claude---(ux-efeitos) C: as cores
    const c = e.code, lado: 0 | 1 = e.shiftKey ? 1 : 0;
    const mover: Readonly<Record<string, [0 | 1, number]>> = {
      KeyA: [0, -1], KeyD: [0, 1], KeyW: [0, -COLUNAS], KeyS: [0, COLUNAS],
      ArrowLeft: [1, -1], ArrowRight: [1, 1], ArrowUp: [1, -COLUNAS], ArrowDown: [1, COLUNAS],
    };
    if (mover[c]) this.mover(...mover[c]);
    else if (c === 'KeyQ' || c === 'KeyP') this.escolher(c === 'KeyQ' ? 0 : 1, ALEATORIO);
    else if (c === 'Tab') { this.comp.alternar(); this.redesenhar(); }
    else if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space') this.lancar();
    else if (c === 'KeyR') { const r = this.l.historico.revanche(); if (r) this.repetir(r); }
    else if (c === 'KeyX') { this.par = trocarLados(this.par); this.redesenhar(); }
    else if (c === 'KeyK') { this.l.modos.ciclar(lado, this.l.dados, this.par[lado]); this.redesenhar(); }
    else if (c === 'KeyE') { this.estadio = proximoEstadio(this.estadio, this.l.estadios.filter((x) => x !== 'bb10')); this.redesenhar(); }
    else if (c === 'Slash') this.grade.focarBusca();
    else if (c === 'KeyV') this.grade.abrirVariacoes(lado, this.par[lado]);
    else if (c === 'Escape') this.l.fechar();
    else if (c === 'KeyO' && this.l.abrirOficina) this.l.abrirOficina();
  }

  nomesDosModos(): [string, string] { return this.l.modos.nomes(this.l.dados, this.par); }

  private passarEstadio(passo: -1 | 1): void {
    const todos = this.l.estadios, i = Math.max(0, todos.indexOf(this.estadio));
    this.estadio = todos[(i + passo + todos.length) % todos.length]!;
    this.redesenhar();
  }

  private escolher(lado: 0 | 1, id: string): void {
    const ids = this.grade.visiveis();
    this.par[lado] = id === ALEATORIO ? ids[Math.floor(Math.random() * ids.length)] ?? this.par[lado] : id;
    this.redesenhar();
  }

  private mover(lado: 0 | 1, passo: number): void {
    this.escolher(lado, this.grade.vizinho(this.par[lado], passo)); // anda de cartão em cartão (o rosto do grupo vizinho)
  }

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

  /** A ficha com a troca de ponta do modo escolhido. */
  private fichaNoModo(lado: 0 | 1): Ficha {
    const f = this.fichas.get(this.par[lado])!;
    const modo = this.l.modos.para(this.par)[lado];
    return modo === undefined ? f : { ...f, trocaRpm: marcasDeTroca({ ponta: compilarPontaDoBey(f.id, this.l.dados, modo) }) };
  }

  private redesenhar(): void {
    this.aplicarVariacoes();
    const [a, b] = [this.fichaNoModo(0), this.fichaNoModo(1)];
    const modos = this.l.modos.para(this.par), ajuste = this.l.ajuste?.();
    const atr = [atributosDaFicha(this.l.dados, a.id, modos[0], ajuste), atributosDaFicha(this.l.dados, b.id, modos[1], ajuste)] as const;
    this.lados[0].mostrar(a, this.retratos.url(a.id), this.indiceDoModo(0), atr[0]);
    this.lados[1].mostrar(b, this.retratos.url(b.id), this.indiceDoModo(1), atr[1]);
    this.giro.mostrar(0, a.id); this.giro.mostrar(1, b.id);
    this.grade.marcar(this.par);
    if (this.comp.aberta) this.comp.mostrar(a, b, this.retratos, this.nomesDosModos(), atr);
    this.estadios.mostrar(this.estadio);
    this.rodape.mostrar(this.l.historico.lista);
  }
}
