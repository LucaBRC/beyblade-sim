// claude---(oficina-tela)
// A ligação da Oficina com a batalha e a seleção (a interface-batalha.ts só chama): carrega os combos salvos uma vez (só com o
// toggle ligado), registra cada um no jogo (combos-no-jogo.ts), abre a tela, segura as teclas dela e leva o combo para a
// seleção. `versao` muda a cada combo registrado ou retirado: a seleção se refaz com a lista nova.
import type { Dados } from '../../../content/carregar.ts';
import type { PecasDoCombo } from '../../../content/oficina-encaixe.ts';
import { apagarCombo, listarCombos, renomearCombo, salvarCombo } from '../../oficina/cliente-combos.ts';
import type { ComboSalvo, Resposta } from '../../oficina/cliente-combos.ts';
import { ID_RASCUNHO, comboComPecas, ehCombo, idsDaSelecao, registrarCombo, retirarCombo } from './combos-no-jogo.ts';
import { TelaOficina } from './tela-oficina.ts';
import { Modelos } from '../modelos-batalha.ts';
import { MalhasPecas } from './malhas-pecas.ts';
import { modeloDoCombo } from './modelo-combo.ts';

export interface LigacaoPonte {
  readonly dados: Dados;
  /** o array de ids da batalha (o mesmo de `indices`): os combos entram no fim */
  readonly ids: string[];
  ligada(): boolean;
  /** o par da batalha por id, e voltar a ele depois de mexer em `ids` (os índices são posições) */
  par(): [string, string];
  definirPar(par: readonly [string, string]): void;
  /** abre a seleção com o combo `id` no 1P */
  aSelecao(id: string): void;
  /** Esc / voltar: a seleção como estava */
  voltar(): void;
}

export class PonteOficina {
  versao = 0;
  private readonly l: LigacaoPonte;
  private tela: TelaOficina | null = null;
  private combos: ComboSalvo[] = [];
  private carga: Promise<void> | null = null;

  constructor(l: LigacaoPonte) {
    this.l = l;
    const malhas = new MalhasPecas(l.dados);
    Modelos.montarCombo = (id) => modeloDoCombo(l.dados, malhas, id); // a batalha e as fotos da seleção montam o combo pelas peças
  }

  get aberta(): boolean { return this.tela?.aberta ?? false; }
  get preparada(): boolean { return this.carga !== null; }
  /** a tela (as capturas leem `vista.pronta`) */
  get telaAtual(): TelaOficina | null { return this.tela; }

  /** Os ids da seleção: com o toggle desligado, só os de fábrica. */
  idsDaSelecao(): string[] { return idsDaSelecao(this.l.ids, this.l.ligada()); }

  /** Lê o arquivo de combos uma vez e registra cada um (o que não monta mais fica de fora, com aviso). Desligada: nada. */
  preparar(): Promise<void> {
    if (!this.l.ligada()) return Promise.resolve();
    this.carga ??= listarCombos().then((cs) => this.mexer(() => {
      for (const c of cs) {
        const erro = registrarCombo(this.l.dados, this.l.ids, c);
        if (erro) console.warn(`combo '${c.nome}' fora da seleção: ${erro}`); else this.combos.push(c);
      }
    }));
    return this.carga;
  }

  abrir(pecas: PecasDoCombo, nome = ''): void {
    this.tela ??= new TelaOficina({
      dados: this.l.dados, combos: () => this.combos, fechar: () => { this.fechar(); this.l.voltar(); },
      salvar: (n, p) => salvarCombo(n, p).then((r) => this.depois(r, () => this.combos.filter((c) => c.id !== (r.ok ? r.combo?.id : undefined)))),
      renomear: (id, n) => renomearCombo(id, n).then((r) => this.depois(r, () => this.combos.filter((c) => c.id !== id), id)),
      apagar: (id) => apagarCombo(id).then((r) => this.depois(r, () => this.combos.filter((c) => c.id !== id), id)),
      batalhar: (p) => this.batalhar(p),
    });
    document.body.append(this.tela.raiz);
    this.tela.abrir(pecas, nome);
  }

  fechar(): void { this.tela?.fechar(); }

  /** Com a tela aberta, toda tecla é dela (nem a batalha nem a seleção a veem); no campo de texto a letra entra. */
  tecla(e: KeyboardEvent): boolean {
    if (!this.aberta) return false;
    e.stopImmediatePropagation();
    if (!(e.target instanceof HTMLInputElement)) e.preventDefault();
    this.tela!.tecla(e);
    return true;
  }

  /** O nome do combo salvo (para abrir a Oficina com ele), ou ''. */
  nomeDe(id: string): string { return ehCombo(id) ? this.combos.find((c) => c.id === id)?.nome ?? '' : ''; }

  private batalhar(pecas: PecasDoCombo): void {
    let id = comboComPecas(this.combos, pecas)?.id;
    if (!id) { // a bancada sem salvar vai como rascunho (o mesmo id: o Batalhar seguinte o troca)
      const erro = this.mexer(() => registrarCombo(this.l.dados, this.l.ids, { id: ID_RASCUNHO, nome: 'Combo da oficina', pecas }));
      if (erro) { console.warn(`oficina: ${erro}`); return; }
      id = ID_RASCUNHO;
    }
    this.fechar();
    this.l.aSelecao(id);
  }

  /** Depois de salvar, renomear ou apagar: o arquivo mudou, então a lista e o jogo acompanham. `resto` = a lista sem o mexido. */
  private depois(r: Resposta, resto: () => ComboSalvo[], antigo?: string): Resposta {
    if (!r.ok) return r;
    this.mexer(() => {
      if (antigo) retirarCombo(this.l.dados, this.l.ids, antigo);
      this.combos = resto();
      if (r.combo) { this.combos.push(r.combo); registrarCombo(this.l.dados, this.l.ids, r.combo); }
    });
    return r;
  }

  /** Mexe em `ids` guardando o par por id (os índices da batalha são posições) e avisa a seleção (versão nova). */
  private mexer<T>(f: () => T): T {
    const par = this.l.par();
    const r = f();
    this.l.definirPar(par);
    this.versao++;
    return r;
  }
}
