// claude---(janela-j)
// A cabeça da J nova: o perfil (o preset da tecla B) com o menu, Relançar e Repetir semente, a busca única, Salvar no perfil / Padrão / Salvar (disco),
// as abas, a linha de conexão e a de status. É a parte que fala com a batalha pelo canal da J (as mesmas mensagens da J de hoje) e guarda a aba e a
// busca de agora. O conteúdo das abas é de main.ts.
import { CONTROLES } from '../controles-nomeados.ts';
import { EM_TESTE, ligadoEm } from '../em-teste.ts';
import type { EstadoJanela } from '../estado-janela.ts';
import * as P from '../protocolo.ts';
import type { Mensagem, PresetBatalha } from '../protocolo.ts';
import { DICAS_BOTOES } from '../textos.ts';
import { el } from '../dom.ts';
import { guardaDoNavegador } from '../../visao/preset-guardado.ts';
import { trocarJanela } from './toggle.ts';

export const ABAS = [['intencoes', 'Intenções'], ['fino', 'Fino'], ['extras', 'Extras'], ['teste', 'Em teste'], ['beys', 'Beys'], ['dev', 'Dev']] as const;
export type Aba = (typeof ABAS)[number][0];
const SUB_PERFIL: Readonly<Record<PresetBatalha, string>> = {
  arcade: 'o jogo de hoje', realista: 'o arcade de antes', 'realista-custom': 'o Realista com o que você salvar', pura: 'sem camada arcade',
};

interface Opcoes {
  estado: EstadoJanela; canal: BroadcastChannel; enviar: (m: Mensagem) => void; nomeDeBey: (id: string) => string;
  redesenhar: () => void; aoAba: (aba: Aba) => void; aoEstado: (m: Extract<Mensagem, { tipo: 'estado' }>) => void;
  /** quantos ajustes a aba Extras mostra (o número no sub-título) */
  nExtras: number;
}

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

export class Cabeca {
  aba: Aba = 'intencoes';
  busca = '';
  private conectada = false;
  private esperaSalvar: ReturnType<typeof setTimeout> | undefined;
  private readonly abas = new Map<Aba, HTMLButtonElement>();
  private readonly subs = new Map<Aba, HTMLElement>();

  private readonly o: Opcoes;

  constructor(o: Opcoes) {
    this.o = o;
    this.menu(); this.botoes(); this.abasDom();
    o.canal.onmessage = (e: MessageEvent) => this.receber(P.lerMensagem(e.data));
    const q = $<HTMLInputElement>('q');
    q.addEventListener('input', () => this.buscar(q.value));
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
      if (e.key === 'Escape' && document.activeElement === q) { q.value = ''; this.buscar(''); q.blur(); }
    });
    setTimeout(() => {
      if (this.conectada) return;
      $('conexao').className = 'conexao fora';
      $('conexao').textContent = 'batalha não está aberta: abra /src/tools/visao/ no mesmo endereço e aperte J';
    }, 1200);
  }

  dizer(texto: string): void { $('status').textContent = texto; }
  contar(n: number): void {
    const resto = this.aba === 'dev' ? '' : '; a aba Dev busca no catálogo inteiro';
    this.dizer(`${n} resultado${n === 1 ? '' : 's'} para "${this.busca}": intenções, ajustes e itens em teste${resto}`);
  }

  abrir(id: string): void { const a = ABAS.find(([x]) => x === id); if (a) { this.aba = a[0]; this.o.aoAba(a[0]); this.o.redesenhar(); } }
  buscar(texto: string): void { this.busca = texto.trim(); $<HTMLInputElement>('q').value = texto; this.o.redesenhar(); }

  /** Redesenha o que é da cabeça: perfil, contador, abas e quais painéis aparecem (com a busca, os de gameplay juntos). */
  desenhar(mudancas: number): void {
    const e = this.o.estado, buscando = this.busca !== '' && this.aba !== 'dev';
    $('perfil-nome').textContent = P.ROTULOS_PRESET[e.preset]; $('perfil-sub').textContent = SUB_PERFIL[e.preset];
    $('cont').textContent = mudancas > 0 ? `${mudancas} alterado${mudancas > 1 ? 's' : ''}` : 'tudo no padrão';
    for (const [id, b] of this.abas) b.classList.toggle('on', this.aba === id);
    const ligadas = EM_TESTE.filter((i) => !e.desligados.has(i.chave) && ligadoEm(i, e.valores[i.chave])).length;
    this.subs.get('teste')!.textContent = `${ligadas}/${EM_TESTE.length}`;
    this.subs.get('fino')!.textContent = String(CONTROLES.length);
    this.subs.get('extras')!.textContent = String(this.o.nExtras);
    const visiveis = buscando ? ['intencoes', 'fino', 'extras', 'teste'] : [this.aba];
    for (const [id] of ABAS) $(`aba-${id}`).hidden = !visiveis.includes(id);
    $('corpo').classList.toggle('buscando', buscando);
    $('painel').classList.toggle('largo', this.aba === 'dev' && !buscando);
    for (const x of document.querySelectorAll<HTMLElement>('[data-ao-buscar]')) x.hidden = buscando;
  }

  private receber(m: Mensagem | null): void {
    if (!m) return;
    if (m.tipo === 'salvou') { clearTimeout(this.esperaSalvar); this.o.estado.aoSalvou(); this.dizer(m.texto); return; } // claude---(j-golpes-padrao)
    if (m.tipo !== 'estado') return;
    this.conectada = true;
    this.o.estado.receber(m); this.o.aoEstado(m); this.o.redesenhar();
    $('conexao').className = 'conexao ok';
    $('conexao').textContent = m.replay ? `batalha em replay (semente ${m.semente}): par e preset não valem`
      : `batalha conectada · ${this.o.nomeDeBey(m.vermelho)} × ${this.o.nomeDeBey(m.azul)} · semente ${m.semente} · ${
        P.ROTULOS_PRESET[m.presetNaRodada ?? (m.fisicaPuraNaRodada ? 'pura' : 'arcade')]
      } nesta rodada`;
  }

  private menu(): void {
    const menu = $('menu'), botao = $('perfil-btn');
    for (const p of P.PRESETS) {
      const b = el('button', ''), t = el('b', '', P.ROTULOS_PRESET[p]);
      b.type = 'button'; b.dataset.dica = DICAS_BOTOES[p]; b.append(t, el('small', '', SUB_PERFIL[p]));
      b.addEventListener('click', () => {
        menu.classList.remove('aberto'); this.o.enviar(P.preset(p));
        this.dizer(`${P.ROTULOS_PRESET[p]}: vale na próxima rodada (Relançar ou Repetir semente)`);
      });
      menu.append(b);
    }
    const volta = el('button', 'antiga');
    volta.type = 'button';
    volta.append(el('b', '', 'Voltar à J de hoje'), el('small', '', 'desliga a J nova (toggle visao.janelaJ.nova)'));
    volta.addEventListener('click', () => trocarJanela(guardaDoNavegador(), false, (url) => location.assign(url)));
    menu.append(volta);
    botao.addEventListener('click', () => menu.classList.toggle('aberto'));
  }

  private botoes(): void {
    const { enviar, estado } = this.o;
    $('relancar').addEventListener('click', () => enviar(P.relancar()));
    $('repetir').addEventListener('click', () => enviar(P.repetir()));
    $('salvar-perfil').addEventListener('click', () => { this.dizer('salvando no perfil…'); enviar(P.salvarPerfil()); });
    $('padrao-perfil').addEventListener('click', () => {
      if (confirm(`Apagar o que foi salvo no perfil ${P.ROTULOS_PRESET[estado.preset]} e voltar aos valores de fábrica dele?`)) enviar(P.padraoPerfil());
    });
    $('salvar').addEventListener('click', () => {
      if (!this.conectada) return this.dizer('não salvou: a batalha não está conectada (abra /src/tools/visao/ no mesmo endereço e aperte J)');
      this.dizer('salvando…'); enviar(P.salvar()); clearTimeout(this.esperaSalvar);
      this.esperaSalvar = setTimeout(() => { // claude---(j-golpes-padrao) sem resposta, a marca do pedido sai
        estado.aoSalvarSemResposta(); this.dizer('a batalha não respondeu em 8 s: confira se a janela da batalha está aberta');
      }, 8000);
    });
  }

  private abasDom(): void {
    for (const [id, nome] of ABAS) {
      const b = el('button', '', nome), sub = el('small', '');
      b.type = 'button'; b.append(sub); b.addEventListener('click', () => this.abrir(id));
      $('abas').append(b); this.abas.set(id, b); this.subs.set(id, sub);
    }
  }
}
