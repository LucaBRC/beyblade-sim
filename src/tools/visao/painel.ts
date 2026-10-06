// claude---(painel)
// Painel F1 da batalha (Tweakpane): um slider por parâmetro calibrável do catálogo, em unidade humana, com a fonte no
// tooltip. Mudar vale na próxima rodada (R/Shift+R/1–4): `aplicar` recompila o content com o tuning em memória.
// "Salvar" manda cada alteração para a rota local do Vite (src/tools/painel/plugin-vite.ts), que grava em data/tuning/.
import { Pane } from 'tweakpane';
import type { Dados } from '../../content/carregar.ts';
import { listarParametros } from '../../content/parametros.ts';
import { EstadoPainel } from '../painel/estado.ts';
import { contarControles, fmt, montarPastas } from '../painel/modelo.ts';
import type { Controle, Pasta } from '../painel/modelo.ts';
import { ESTILO } from './painel-estilo.ts';
import { CanalAjustes } from './canal-ajustes.ts'; // claude---(ajustes)
import { enviarSalvar, noApp, voltarAoPadrao } from '../painel/cliente-salvar.ts'; // claude---(salvar-exe)
import type { Ligado, Pasta_ } from './painel-tipos.ts'; // claude---(configs-livres)
import { botoesDoPerfil } from './painel-perfil.ts'; // claude---(configs-livres)
import type { AcoesPerfil } from './painel-perfil.ts'; // claude---(configs-livres)

export class Painel {
  private readonly estado: EstadoPainel;
  private readonly pastas: Pasta[];
  private readonly ligados = new Map<string, Ligado>();
  private raiz: HTMLDivElement | null = null;
  private status: HTMLDivElement | null = null;
  private aberto = false;
  private mensagem = '';
  private readonly dados: Dados;
  private perfil: AcoesPerfil | null = null; private pane: Pasta_ | null = null; // claude---(configs-livres) Salvar no perfil / Padrão: o canal da J liga

  constructor(dados: Dados, abrir = false) {
    this.dados = dados;
    const catalogo = listarParametros(dados);
    this.estado = new EstadoPainel(catalogo, dados.tuning);
    this.pastas = montarPastas(catalogo);
    window.addEventListener('keydown', (e) => {
      if (e.code !== 'F1') return;
      e.preventDefault(); // o Chrome abriria a ajuda
      this.alternar();
    });
    if (abrir) this.alternar();
    // claude---(ajustes) a janela de ajustes (F2) é outra vista deste estado: o canal dela nasce aqui (o main.ts não muda) e já
    // põe o perfil ativo como camada antes da 1ª rodada. No ?replay= o painel não entra na rodada (replay-visao.ts usa o Dados cru).
    new CanalAjustes(this, dados, () => new URLSearchParams(location.search).has('replay'));
  }

  /** Os atalhos da batalha não valem enquanto o dono digita num campo do painel. */
  digitando(e: KeyboardEvent): boolean {
    const alvo = e.target;
    if (!(alvo instanceof Element)) return false;
    return alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || (this.raiz?.contains(alvo) ?? false);
  }

  alternar(): void {
    this.aberto = !this.aberto;
    if (this.aberto && !this.raiz) this.montar();
    if (this.raiz) this.raiz.style.display = this.aberto ? 'block' : 'none';
  }

  /** Há valor novo que a rodada em curso ainda não usa? */
  pendente(): boolean { return this.estado.precisaAplicar(); }

  // claude---(janela-arcade) a janela arcade (canal-arcade.ts) mexe neste mesmo estado: vale na próxima rodada, como um slider do F1
  /** Muda uma chave (SI), como o slider do F1; `false` se nada mudou ou se a chave não é calibrável. */
  mudar(chave: string, si: number): boolean {
    if (!this.estado.mudar(chave, si)) return false;
    this.atualizarTudo();
    return true;
  }
  valorDe(chave: string): number | undefined { return this.estado.valorDe(chave); }
  alterada(chave: string): boolean { return this.estado.alterada(chave); }
  // claude---(ajustes) a janela de ajustes (canal-ajustes.ts): várias chaves de uma vez (um redesenho só) e o perfil ativo
  mudarVarios(valores: Readonly<Record<string, number>>): number {
    let n = 0;
    for (const [k, v] of Object.entries(valores)) if (this.estado.mudar(k, v)) n++;
    if (n > 0) this.atualizarTudo();
    return n;
  }
  definirPerfil(nome: string | null, valores: Readonly<Record<string, number>>): void { this.estado.definirPerfil(nome, valores); this.atualizarTudo(); }
  /** claude---(configs-livres) liga os botões do perfil (o painel pode já estar aberto, com `?painel=1`) */
  ligarPerfil(a: AcoesPerfil): void { this.perfil = a; if (this.pane) botoesDoPerfil(this.pane, a, (t) => { this.dizer(t); }, this.raiz); }
  /** claude---(configs-livres) volta estas chaves ao disco (o perfil da tecla B que saiu, o Padrão) */
  voltarChaves(chaves: readonly string[]): void { if (this.estado.descartarChaves(chaves).length > 0) this.atualizarTudo(); }
  perfilAtivo(): string | null { return this.estado.perfilAtivo().nome; }
  pendentes(): string[] { return [...this.estado.pendentes().keys()]; }

  /**
   * Recompila com o tuning em memória (`compilar` recebe o `Dados` novo). Se a compilação falhar, o que não foi salvo
   * é descartado, o content volta ao tuning de disco e o painel mostra o motivo. Devolve a mensagem de erro, ou null.
   */
  aplicar(compilar: (dados: Dados) => void): string | null {
    if (!this.estado.precisaAplicar()) return null;
    try {
      compilar(this.estado.dados(this.dados));
      this.estado.marcarAplicado();
      return null;
    } catch (e) {
      const motivo = e instanceof Error ? e.message : String(e);
      this.estado.descartar();
      compilar(this.estado.dados(this.dados));
      this.estado.marcarAplicado();
      this.atualizarTudo();
      this.dizer(`não compilou, alterações descartadas: ${motivo}`);
      return motivo;
    }
  }

  /** A linha do HUD: o atalho e, se houver, o aviso de que há valor mexido e não salvo. */
  linhaHud(): string {
    const n = this.estado.pendentes().size;
    const perfil = this.estado.perfilAtivo().nome; // claude---(ajustes)
    const p = perfil ? ` · perfil ${perfil}` : '';
    if (n === 0) return `\nF1 painel de parâmetros${p}`;
    return `\nF1 painel${p} · ALTERADO (NÃO SALVO): ${n} parâmetro${n > 1 ? 's' : ''}${
      this.estado.precisaAplicar() ? ' · R relança com eles' : ' · em uso nesta rodada'
    }`;
  }

  private dizer(texto: string): string { // claude---(janela-arcade) devolve o texto (o salvar o repassa à janela)
    this.mensagem = texto;
    if (this.status) this.status.textContent = texto;
    return texto;
  }

  private montar(): void {
    const estilo = document.createElement('style');
    estilo.textContent = ESTILO;
    document.head.appendChild(estilo);
    this.raiz = document.createElement('div');
    this.raiz.id = 'painel-f1';
    this.status = document.createElement('div');
    this.status.className = 'painel-status';
    this.raiz.appendChild(this.status);
    document.body.appendChild(this.raiz);

    const n = contarControles(this.pastas);
    const pane = new Pane({ container: this.raiz, title: `Parâmetros (F1) · ${n.ajustaveis} ajustáveis, ${n.somenteLeitura} só leitura` }) as unknown as Pasta_;
    pane.addButton(
      { title: noApp() ? 'Salvar alterados (fica no app, D:/beyblade/app/dados)' : 'Salvar alterados em data/tuning/' }
    ).on('click', () => void this.salvar());
    this.pane = pane; // claude---(configs-livres)
    if (this.perfil) botoesDoPerfil(pane, this.perfil, (t) => { this.dizer(t); }, this.raiz); // claude---(configs-livres)
    pane.addButton({ title: 'Descartar alterações' }).on(
      'click', () => { this.estado.descartar(); this.atualizarTudo(); this.dizer('alterações descartadas (R aplica)'); }
    );
    if (noApp()) { // claude---(salvar-exe) desfazer: apaga as chaves salvas no app e recarrega com o padrão do jogo
      pane.addButton({ title: 'Voltar ao padrão do jogo (apaga os salvos no app)' }).on('click', () => {
        if (!confirm('Apagar TODOS os ajustes salvos no app e voltar ao padrão do jogo? A tela recarrega e o que não foi salvo se perde.')) return;
        void voltarAoPadrao().then((t) => { this.dizer(t); if (!t.startsWith('RECUSADO')) location.reload(); });
      });
    }
    for (const pasta of this.pastas) {
      const f = pane.addFolder({ title: pasta.titulo, expanded: false });
      for (const grupo of pasta.grupos) {
        const sub = f.addFolder({ title: grupo.nome, expanded: false });
        for (const c of grupo.controles) this.ligar(sub, c);
      }
    }
    this.dizer(this.mensagem || 'Mexa nos sliders e aperte R: a rodada nova usa os valores. Salvar grava no arquivo de tuning.');
  }

  private ligar(pasta: Pasta_, c: Controle): void {
    const obj = { v: c.valorHumano };
    const f = c.faixa;
    const ligacao = pasta.addBinding(
      obj, 'v', f ? { label: c.rotulo, min: f.min, max: f.max, step: f.passo } : { label: c.rotulo, readonly: true, format: (x: number) => fmt(x) }
    );
    ligacao.element.title = c.dica;
    if (f) {
      ligacao.on('change', (ev) => {
        const si = ev.value <= f.min ? f.minSi : ev.value >= f.max ? f.maxSi : ev.value / c.fator;
        if (this.estado.mudar(c.chave, si)) this.marcar(c.chave);
      });
    }
    this.ligados.set(c.chave, { c, obj, ligacao });
  }

  private marcar(chave: string): void {
    this.ligados.get(chave)?.ligacao.element.classList.toggle('painel-alterado', this.estado.alterada(chave));
  }

  private atualizarTudo(): void {
    for (const [chave, l] of this.ligados) {
      if (!l.c.faixa) continue;
      l.obj.v = (this.estado.valorDe(chave) ?? 0) * l.c.fator;
      l.ligacao.refresh();
      this.marcar(chave);
    }
  }

  /** Salva os alterados (claude---(janela-arcade) só os que passam no `filtro`) e devolve o texto do resultado, que também vai ao status. */
  async salvar(filtro: (chave: string) => boolean = () => true): Promise<string> {
    const pedidos = [...this.estado.pendentes()].filter(([chave]) => filtro(chave));
    if (pedidos.length === 0) return this.dizer('nada alterado para salvar');
    // claude---(salvar-exe) o envio saiu para painel/cliente-salvar.ts
    const r = await enviarSalvar(pedidos, (chave) => { this.estado.marcarSalvo(chave); this.marcar(chave); });
    if (r.semRota) return this.dizer('sem rota de salvar: só funciona com `vite` em dev (npm run dev), no localhost');
    const onde = noApp() ? '\n(app: valem ao abrir; "Voltar ao padrão do jogo" apaga)' : '';
    return this.dizer(`${r.salvos} de ${pedidos.length} salvo${r.salvos === 1 ? '' : 's'}\n${r.linhas.join('\n')}${onde}`);
  }
}
