// claude---(oficina-tela)
// A tela da Oficina (mockup A, acervo/mockups-arte/oficina/oficina-a-bancada.png): os 5 encaixes à esquerda, o bey em vista
// explodida no centro, as peças do encaixe à direita e, embaixo, massa, altura, ATK/DEF/STA, o selo do encaixe, Salvar combo
// e Batalhar. A lógica é a do content (oficina-pecas.ts, montarCombo); aqui só o estado da bancada, o desenho e as teclas.
import type { Dados } from '../../../content/carregar.ts';
import type { PecasDoCombo } from '../../../content/oficina-encaixe.ts';
import { ENCAIXES, origemDaPeca, pecasDisponiveis, trocarPeca } from '../../../content/oficina-pecas.ts';
import type { Encaixe, EstadoOficina, PecaDisponivel } from '../../../content/oficina-pecas.ts';
import type { ComboSalvo, Resposta } from '../../oficina/cliente-combos.ts';
import { classe, el, encaixar } from '../selecao/dom.ts';
import { nomeCurto, separarNome } from '../selecao/ficha.ts';
import { MalhasPecas } from './malhas-pecas.ts';
import { PainelPecas } from './painel-pecas.ts';
import { resumoDaBancada, textoAltura, textoMassa } from './resumo-oficina.ts';
import type { ResumoOficina } from './resumo-oficina.ts';
import { ROTULO, VistaExplodida } from './vista-explodida.ts';
import './oficina.css';

export interface LigacaoOficina {
  readonly dados: Dados;
  combos(): readonly ComboSalvo[];
  salvar(nome: string, pecas: PecasDoCombo): Promise<Resposta>;
  renomear(id: string, nome: string): Promise<Resposta>;
  apagar(id: string): Promise<Resposta>;
  /** leva a bancada para a seleção, já escolhida no lado do jogador */
  batalhar(pecas: PecasDoCombo): void;
  fechar(): void;
}

const MAPA = { face: 'faces', clearWheel: 'clearWheels', metalWheel: 'metalWheels', track: 'tracks', tip: 'tips' } as const;

export class TelaOficina {
  readonly raiz: HTMLDivElement;
  readonly vista: VistaExplodida;
  private readonly l: LigacaoOficina;
  private readonly palco: HTMLDivElement;
  private readonly slots = new Map<Encaixe, HTMLDivElement>();
  private readonly painel = new PainelPecas();
  private readonly rodape: HTMLDivElement;
  private readonly dialogo: HTMLDivElement;
  private readonly malhas: MalhasPecas;
  private estado: EstadoOficina = { pecas: { face: '', clearWheel: '', metalWheel: '', tip: '' } };
  private encaixe: Encaixe = 'face';
  private lista: PecaDisponivel[] = [];
  private resumo: ResumoOficina | null = null;
  private nomeSalvo = '';
  private readonly fotos = new Map<string, string>();

  constructor(l: LigacaoOficina) {
    this.l = l;
    this.malhas = new MalhasPecas(l.dados);
    this.vista = new VistaExplodida(this.malhas);
    this.raiz = el('div');
    this.raiz.id = 'oficina';
    this.palco = el('div', 'of-palco');
    const topo = el('div', 'of-topo');
    topo.innerHTML = '<div class="voltar" title="voltar à seleção (Esc)">&#8617;</div><h1>OFICINA</h1><div class="fechar" title="fechar (Esc)">&#10005;</div>';
    topo.querySelectorAll('.voltar,.fechar').forEach((b) => b.addEventListener('click', () => l.fechar()));
    const esq = el('div', 'of-esq');
    for (const e of ENCAIXES) {
      const s = el('div', 'of-slot');
      s.addEventListener('click', () => { this.encaixe = e; this.redesenhar(false); });
      this.slots.set(e, s);
      esq.append(s);
    }
    esq.append(el('div', 'of-dica', 'W/S ou 1–5 escolhe o encaixe · A/D troca a peça · G salva · Enter batalha · Esc volta'));
    const centro = el('div', 'of-centro');
    centro.append(this.vista.raiz);
    this.painel.aoEscolher = (id) => this.trocar(id);
    this.painel.aoAba = (a) => (a === 'salvos' ? this.mostrarSalvos() : this.redesenhar(false));
    this.painel.aoCarregar = (c) => { this.estado = { pecas: { ...c.pecas } }; this.nomeSalvo = c.nome; this.redesenhar(true); };
    this.painel.aoRenomear = (c, nome) => void l.renomear(c.id, nome).then((r) => this.depois(r, 'renomeado', () => this.mostrarSalvos()));
    this.painel.aoApagar = (c) => void l.apagar(c.id).then((r) => this.depois(r, 'apagado', () => this.mostrarSalvos()));
    this.rodape = el('div', 'of-rod');
    this.rodape.addEventListener('click', (e) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('[data-acao]')?.dataset['acao'];
      if (a === 'salvar') this.abrirDialogo(); else if (a === 'batalhar') this.batalhar();
    });
    this.dialogo = el('div', 'of-dialogo');
    this.dialogo.innerHTML = '<b>SALVAR COMBO</b><input class="of-nome" maxlength="40" placeholder="nome do combo"><div class="bts"><button data-d="ok">Salvar</button><button data-d="nao">Cancelar</button></div><small></small>';
    this.dialogo.addEventListener('click', (e) => { const d = (e.target as HTMLElement).dataset['d']; if (d === 'ok') this.confirmarSalvar(); else if (d === 'nao') classe(this.dialogo, 'on', false); });
    this.dialogo.querySelector('input')!.addEventListener('confirmar', () => this.confirmarSalvar());
    this.palco.append(topo, esq, centro, this.painel.raiz, this.rodape, this.dialogo, el('div', 'of-msg'));
    this.raiz.append(this.palco);
    window.addEventListener('resize', () => encaixar(this.palco));
  }

  get aberta(): boolean { return this.raiz.classList.contains('aberta'); }
  get pecas(): PecasDoCombo { return this.estado.pecas; }

  abrir(pecas: PecasDoCombo, nome = ''): void {
    this.estado = { pecas: { ...pecas } };
    this.nomeSalvo = nome;
    this.raiz.classList.add('aberta');
    encaixar(this.palco);
    this.vista.abrir();
    this.redesenhar(true);
  }

  fechar(): void { this.raiz.classList.remove('aberta'); classe(this.dialogo, 'on', false); this.vista.fechar(); }

  /** Teclado (a interface encaminha tudo com a tela aberta; o Enter de um campo de texto vira o evento 'confirmar' dele). */
  tecla(e: KeyboardEvent): void {
    const campo = e.target instanceof HTMLInputElement ? e.target : null;
    if (campo) { if (e.key === 'Enter') campo.dispatchEvent(new Event('confirmar')); else if (e.key === 'Escape') { campo.blur(); classe(this.dialogo, 'on', false); } return; }
    const c = e.code, i = ENCAIXES.indexOf(this.encaixe);
    if (c === 'Escape') { if (this.dialogo.classList.contains('on')) classe(this.dialogo, 'on', false); else this.l.fechar(); }
    else if (c === 'KeyW' || c === 'ArrowUp' || c === 'KeyS' || c === 'ArrowDown') { this.encaixe = ENCAIXES[(i + (c === 'KeyW' || c === 'ArrowUp' ? 4 : 1)) % 5]!; this.redesenhar(false); }
    else if (/^Digit[1-5]$/.test(c)) { this.encaixe = ENCAIXES[Number(c.slice(5)) - 1]!; this.redesenhar(false); }
    else if (c === 'KeyA' || c === 'ArrowLeft' || c === 'KeyD' || c === 'ArrowRight') this.passo(c === 'KeyA' || c === 'ArrowLeft' ? -1 : 1);
    else if (c === 'KeyG') this.abrirDialogo();
    else if (c === 'Enter' || c === 'NumpadEnter') this.batalhar();
  }

  /** Escolhe a peça `id` no encaixe atual (a grade só chama com peça que encaixa). */
  trocar(id: string): void { this.estado = trocarPeca(this.l.dados, this.estado, this.encaixe, id); this.redesenhar(true); }

  private passo(d: number): void {
    const livres = this.lista.filter((p) => !p.bloqueio);
    const i = livres.findIndex((p) => p.id === this.estado.pecas[this.encaixe]);
    const p = livres[(i + d + livres.length) % livres.length];
    if (p) this.trocar(p.id);
  }

  private nomeDe = (e: Encaixe, id: string | undefined): { nome: string; origem: string } => {
    const p = id === undefined ? undefined : (this.l.dados[MAPA[e]] as ReadonlyMap<string, { nome: string }>).get(id);
    const o = id === undefined ? undefined : origemDaPeca(this.l.dados, e, id);
    return { nome: p ? nomeCurto(p.nome) : id ?? '—', origem: o ? separarNome(o.nome).nome : '' };
  };

  /** `pecasMudaram`: refaz o resumo e a vista; senão só a grade e o encaixe marcado. */
  private redesenhar(pecasMudaram: boolean): void {
    const p = this.estado.pecas;
    for (const [e, s] of this.slots) {
      const n = this.nomeDe(e, p[e]);
      s.innerHTML = `<i>${ROTULO[e]}:</i><b>${p[e] === undefined ? '— (o fundo 4D faz o papel do track)' : `${n.nome}${n.origem ? ` (${n.origem})` : ''}`}</b>`;
      classe(s, 'sel', e === this.encaixe);
    }
    this.lista = pecasDisponiveis(this.l.dados, this.estado, this.encaixe)
      .sort((a, b) => Number(!!a.bloqueio) - Number(!!b.bloqueio) || this.nomeDe(this.encaixe, a.id).nome.localeCompare(this.nomeDe(this.encaixe, b.id).nome));
    this.painel.mostrarPecas(ROTULO[this.encaixe], this.lista, p[this.encaixe], (x) => this.nomeDe(this.encaixe, x.id), (id) => this.fotos.get(`${this.encaixe}:${id}`));
    const enc = this.encaixe;
    void this.malhas.fotografar(enc, this.lista.map((x) => x.id), (id, url) => { if (url) this.fotos.set(`${enc}:${id}`, url); if (enc === this.encaixe) this.painel.atualizarFoto(id, url); }, () => enc === this.encaixe && this.aberta);
    if (!pecasMudaram) return;
    this.resumo = resumoDaBancada(this.l.dados, p);
    this.desenharRodape(this.resumo);
    void this.vista.mostrar(p, Object.fromEntries(ENCAIXES.map((e) => [e, this.nomeDe(e, p[e]).nome])));
  }

  private desenharRodape(r: ResumoOficina): void {
    const barras = r.barras.map((b) => `<div class="b ${b.chave}"><span>${b.rotulo}</span><div class="tr"><i style="width:${(100 * b.fracao).toFixed(1)}%"></i></div><em>${b.texto}</em></div>`).join('');
    const icone = r.selo.tipo === 'erro' ? '&#10006;' : r.selo.tipo === 'aviso' ? '!' : '&#10004;';
    this.rodape.innerHTML = `<div class="n"><small>Massa</small><b>${textoMassa(r)}</b></div><div class="n"><small>Altura</small><b>${textoAltura(r)}</b></div>
      <div class="barras">${barras || '<div class="vaz">sem atributos: o combo não monta</div>'}</div>
      <div class="selo ${r.selo.tipo}" title="${r.selo.detalhe.replace(/"/g, '&quot;')}"><i>${icone}</i>${r.selo.tipo === 'erro' ? r.selo.detalhe.split('\n')[0] : r.selo.texto}</div>
      <div class="bt${r.combo.ok ? '' : ' off'}" data-acao="salvar">Salvar combo</div><div class="bt bat${r.combo.ok ? '' : ' off'}" data-acao="batalhar">Batalhar</div>`;
  }

  private mostrarSalvos(): void {
    this.painel.mostrarSalvos(this.l.combos(), (c) => ENCAIXES.filter((e) => c.pecas[e] !== undefined).map((e) => this.nomeDe(e, c.pecas[e]).nome).join(' · '));
  }

  private abrirDialogo(): void {
    if (!this.resumo?.combo.ok) return;
    classe(this.dialogo, 'on', true);
    const inp = this.dialogo.querySelector('input')!;
    inp.value = this.nomeSalvo || `${this.nomeDe('metalWheel', this.estado.pecas.metalWheel).nome} ${this.nomeDe('face', this.estado.pecas.face).nome}`;
    inp.focus(); inp.select();
  }

  private confirmarSalvar(): void {
    const nome = this.dialogo.querySelector('input')!.value;
    void this.l.salvar(nome, this.estado.pecas).then((r) => this.depois(r, 'salvo', () => { this.nomeSalvo = nome.trim(); classe(this.dialogo, 'on', false); }));
  }

  private batalhar(): void { if (this.resumo?.combo.ok) this.l.batalhar(this.estado.pecas); }

  private depois(r: Resposta, feito: string, ok: () => void): void {
    const msg = this.palco.querySelector<HTMLElement>('.of-msg')!;
    msg.textContent = r.ok ? `combo ${feito}${r.combo ? `: ${r.combo.nome}` : ''}` : `não deu: ${r.erro}`;
    classe(msg, 'erro', !r.ok);
    if (r.ok) ok();
    this.dialogo.querySelector('small')!.textContent = r.ok ? '' : r.erro;
  }
}
