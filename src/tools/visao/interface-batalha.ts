// claude---(selecao-hud)
// A ligação da tela de batalha com a seleção (S), a transição de 2 s, o HUD novo e o texto técnico (H). O main.ts só
// chama: aoLancar a cada rodada, quadro a cada quadro, e respeita `bloqueia` (seleção ou transição abertas = pausa).
// Parâmetros de URL: ?a=<id>&b=<id> (o par; os dois válidos pulam a seleção), ?selecao=1 (abre mesmo com o par),
// ?comparar=1 (abre com a comparação Tab), ?tecnico=1 (o texto técnico do H já aberto).
import type { Dados } from '../../content/carregar.ts';
import type { EstadoControles } from '../../game/controles-tipos.ts'; // claude---(vfx-astra)
import { cpuDaUrl, GOLPES_DAS_TECLAS, TECLA_CPU } from '../controles/teclas.ts'; // claude---(controles-manuais)
import { idsDosEstadios, proximoEstadio } from './ciclo-estadio.ts'; // claude---(integra-assets)
import type { Rodada } from './batalha.ts';
import { HudNovo } from './hud/hud-tela.ts';
import type { ModosDaBatalha } from './modos-visao.ts';
import { escolhaDaUrl, escolhaDoBey } from './selecao/escolha.ts';
import { PainelGolpes } from './golpes-em-teste.ts'; // claude---(golpes-no-jogo)
import type { GolpesLigados } from '../controles/controlador.ts';
import type { Escolha } from './selecao/escolha.ts';
import type { AcaoAtributo, AjusteDoDono, Atributo } from './selecao/ajuste.ts'; // claude---(painel-j)
import { Historico } from './selecao/historico.ts';
import { TelaSelecao } from './selecao/tela.ts';
import { Transicao } from './selecao/transicao.ts';
import type { LimiaresVfx } from './vfx/niveis.ts';

export interface LigacaoInterface {
  readonly dados: Dados;
  readonly ids: readonly string[];
  /** [vermelho, azul], o mesmo array das teclas 1–9 e da janela arcade */
  readonly indices: [number, number];
  readonly modos: ModosDaBatalha;
  readonly limiares: LimiaresVfx;
  readonly hudTexto: HTMLElement;
  estadioAtual(): string;
  rotuloEstadio(): string;
  /** troca o estádio (sem lançar) */
  irParaEstadio(id: string): void;
  lancar(repetir?: boolean): void;
  replay(): boolean;
  /** digitando num campo (painel F1, sliders): as teclas não são da interface */
  digitando(e: KeyboardEvent): boolean;
  /** claude---(painel-j) o ajuste do dono sobre ATK/DEF/STA (um dono só: o main.ts lê o mesmo em todo lançamento) */
  readonly ajuste?: AjusteDoDono;
  /** claude---(preset-realista) o preset da rodada, para o HUD (canal-arcade.ts) */
  preset?(): string;
  metal?(): { ativo: boolean; tick: number; vencedor: boolean; estado?: EstadoControles | null }; // claude---(vfx-astra)
  lookAtual?(): string; // claude---(vfx-gemini-a)
}

const FIM: Readonly<Record<string, string>> = { 'ring-out': 'ring out', 'sleep-out': 'sleep out', empate: 'empate' };

export class InterfaceBatalha {
  private readonly l: LigacaoInterface;
  private readonly busca: URLSearchParams;
  private readonly hud: HudNovo;
  private readonly transicao = new Transicao();
  private readonly historico = new Historico();
  private tela: TelaSelecao | null = null;
  private rodada: Rodada | null = null;
  private registrada: Rodada | null = null;
  private parDaRodada = '';
  private numero = 0;
  private pausado = false; // claude---(controles-manuais) os golpes não valem na pausa
  private readonly cpuLados: [boolean, boolean]; // claude---(controles-manuais)
  private cpuTocada = false; // claude---(controles-manuais) apertou Y: vale como ?cpu= explícito (o toggle controles.cpu.ligado não manda mais)
  private readonly golpesTeste: PainelGolpes; // claude---(golpes-no-jogo) tecla F

  constructor(l: LigacaoInterface, busca: URLSearchParams) {
    this.l = l;
    this.busca = busca;
    this.cpuLados = cpuDaUrl(busca.get('cpu')); // claude---(controles-manuais)
    this.hud = new HudNovo(l.limiares);
    this.golpesTeste = new PainelGolpes(() => { if (!this.l.replay()) this.l.lancar(true); }); // claude---(golpes-no-jogo) mexeu: a mesma partida de novo
    document.body.append(this.hud.raiz, this.transicao.raiz, this.golpesTeste.raiz);
    if (busca.get('tecnico') === '1') document.body.classList.add('tecnico');
    [busca.get('a'), busca.get('b')].forEach((v, lado) => {
      const e = escolhaDaUrl(l.dados, v);
      if (e) l.indices[lado as 0 | 1] = l.ids.indexOf(e.origem);
    });
    window.addEventListener('keydown', (e) => this.tecla(e), true); // captura: antes das teclas da batalha
  }

  /** claude---(controles-manuais) que lados a CPU joga na próxima rodada (a tecla Y liga e desliga a do 2P) */
  cpu(): readonly [boolean, boolean] { return this.cpuLados; }
  /** claude---(controles-manuais) `?cpu=` na URL ou a tecla Y: a CPU joga mesmo com controles.cpu.ligado = 0 */
  cpuExplicita(): boolean { return this.busca.has('cpu') || this.cpuTocada; }
  /** claude---(golpes-no-jogo) os interruptores do painel F para a próxima rodada */
  golpes(): GolpesLigados { return this.golpesTeste.ligados(); }

  /** Seleção ou transição na frente: a batalha fica pausada e sem teclas. */
  get bloqueia(): boolean { return (this.tela?.aberta ?? false) || this.transicao.ativa; }

  /** Depois da primeira rodada: abre a seleção se a URL não trouxe o par (nunca no replay). */
  iniciar(): void {
    if (this.l.replay()) return;
    const par = escolhaDaUrl(this.l.dados, this.busca.get('a')) && escolhaDaUrl(this.l.dados, this.busca.get('b'));
    if (!par || this.busca.get('selecao') === '1' || this.busca.get('comparar') === '1') this.abrir(this.busca.get('comparar') === '1');
  }

  aoLancar(r: Rodada, ids: readonly [string, string]): void {
    this.rodada = r;
    const par = `${ids[0]}|${ids[1]}|${this.l.estadioAtual()}`;
    this.numero = par === this.parDaRodada ? this.numero + 1 : 1;
    this.parDaRodada = par;
    this.hud.novaRodada(r, [this.l.dados.beys.get(ids[0])?.tipo ?? null, this.l.dados.beys.get(ids[1])?.tipo ?? null]);
  }

  quadro(tecnico: string, pausado: boolean, lento: boolean, lookNome?: string): void {
    const r = this.rodada;
    if (!r) return;
    this.pausado = pausado; // claude---(controles-manuais)
    if (this.golpesTeste.aberto) this.golpesTeste.avisar(r.controle !== undefined, this.l.replay()); // claude---(golpes-no-jogo)
    if (this.l.hudTexto.textContent !== tecnico) this.l.hudTexto.textContent = tecnico;
    document.body.classList.add('hud-novo');
    const modos = this.l.replay() ? ['', ''] as const : this.l.modos.nomes(this.l.dados, this.par());
    this.hud.quadro({ rodada: r, modos, estadio: this.l.rotuloEstadio(), numero: this.numero, placar: null, pontosParaVencer: this.l.dados.regras?.pontosParaVencer ?? 3, pausado, lento, preset: this.l.preset?.(), metal: this.l.metal?.(), look: this.l.lookAtual?.() ?? lookNome }); // claude---(vfx-astra) claude---(vfx-gemini-a) claude---(vfx-gemini-b) // claude---(preset-realista)
    if (r.resultado && this.registrada !== r && !this.l.replay()) {
      this.registrada = r;
      const v = r.resultado.vencedor;
      this.historico.registrar({ escolhas: this.par().map((id) => escolhaDoBey(this.l.dados, id)) as [Escolha, Escolha], estadio: this.l.estadioAtual(),
        resultado: `${v === null ? 'empate' : v === 0 ? 'vermelho' : 'azul'} · ${FIM[r.resultado.finalizacao]}` });
    }
  }

  private par(): [string, string] { return [this.l.ids[this.l.indices[0]]!, this.l.ids[this.l.indices[1]]!]; }

  private abrir(comparar = false): void {
    this.tela ??= this.criarTela();
    document.body.append(this.tela.raiz);
    this.tela.abrir(this.par(), this.l.estadioAtual(), comparar); // lê `indices`: a janela J pode ter trocado o par
  }

  private criarTela(): TelaSelecao {
    const estadios = ['bb10'];
    const labs = idsDosEstadios(this.l.dados); // claude---(integra-assets) laboratórios e estádios do acervo
    for (let e = proximoEstadio('bb10', labs); e !== 'bb10'; e = proximoEstadio(e, labs)) estadios.push(e);
    return new TelaSelecao({ dados: this.l.dados, ids: this.l.ids, estadios, modos: this.l.modos, historico: this.historico,
      ...(this.l.ajuste ? { ajuste: () => this.l.ajuste?.atual(), ajustar: (id: string, modo: string | undefined, chave: Atributo, acao: AcaoAtributo) => { this.l.ajuste?.mudar(id, modo, chave, acao); } } : {}), // claude---(painel-j)
      confirmar: (par, estadio) => this.confirmar(par, estadio), fechar: () => this.tela?.fechar() });
  }

  /** LANÇAR: par e estádio, rodada nova (semente nova) e a transição de 2 s por cima, com a batalha pausada. */
  private confirmar(par: readonly [Escolha, Escolha], estadio: string): void {
    const tela = this.tela;
    if (!tela || this.transicao.ativa) return;
    const modos = tela.nomesDosModos();
    tela.fechar();
    par.forEach((e, lado) => { this.l.indices[lado as 0 | 1] = this.l.ids.indexOf(e.origem); }); // hoje o sim compila pelo bey de origem
    if (estadio !== this.l.estadioAtual()) this.l.irParaEstadio(estadio);
    this.l.lancar();
    const f = (e: Escolha) => tela.fichas.get(e.origem)!;
    this.transicao.mostrar(f(par[0]), f(par[1]), this.l.rotuloEstadio(), modos, () => {});
  }

  private tecla(e: KeyboardEvent): void {
    if (e.ctrlKey || e.metaKey || e.altKey || e.code === 'F12' || this.l.digitando(e)) return;
    const engolir = (): void => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (this.transicao.ativa) return engolir();
    if (this.tela?.aberta) { engolir(); this.tela.tecla(e); return; }
    if (e.code === 'KeyH') { engolir(); document.body.classList.toggle('tecnico'); }
    else if (e.code === 'KeyF') { engolir(); this.golpesTeste.alternar(); } // claude---(golpes-no-jogo)
    else if ((e.code === 'KeyS' || e.code === 'Escape') && !this.l.replay() && this.rodada) { engolir(); this.abrir(); }
    else if (e.code === TECLA_CPU && this.rodada?.controle) { engolir(); const c = this.rodada.controle.controles; c.definirCpu(1, !c.cpuDo(1)); this.cpuLados[1] = c.cpuDo(1); this.cpuTocada = true; } // claude---(controles-manuais) CPU do 2P
    else if (GOLPES_DAS_TECLAS[e.code] && this.rodada?.controle && !this.pausado && !this.l.replay()) { // claude---(controles-manuais) um golpe manual
      engolir();
      if (!e.repeat) this.rodada.controle.controles.pedir(...GOLPES_DAS_TECLAS[e.code]!);
    }
  }
}
