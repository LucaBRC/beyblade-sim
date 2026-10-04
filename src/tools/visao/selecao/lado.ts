// claude---(selecao-hud)
// O painel de um jogador na seleção (mockup selecao-a): foto grande, nome, tipo, giro, peças com massa, massa total,
// troca de ponta e os modos (clique ou K / Shift+K). Redesenha só quando a escolha ou o modo mudam.
import { el } from './dom.ts';
import { chaveAtributos, htmlAtributos } from './atributos.ts'; // claude---(selecao-atributos)
import type { AtributosDaFicha } from './atributos.ts'; // claude---(selecao-atributos)
import { NOME_TIPO, num } from './ficha.ts';
import type { Ficha } from './ficha.ts';

const LADO = [{ tag: '1P', cor: 'VERMELHO', k: 'K' }, { tag: '2P', cor: 'AZUL', k: 'Shift+K' }] as const;

export class PainelJogador {
  readonly raiz: HTMLDivElement;
  /** clique num modo: o índice dele em `ficha.modos` */
  aoModo: (indice: number) => void = () => {};
  /** claude---(painel-j) clique em − / + / padrão de um atributo (ajuste do dono) */
  aoAtributo: (chave: 'atk' | 'def' | 'sta', acao: 'menos' | 'mais' | 'padrao') => void = () => {};
  private readonly lado: 0 | 1;
  private chave = '';

  constructor(lado: 0 | 1) {
    this.lado = lado;
    this.raiz = el('div', `jog j${lado + 1}`);
    this.raiz.addEventListener('click', (e) => {
      const m = (e.target as HTMLElement).closest<HTMLElement>('[data-modo]');
      if (m) this.aoModo(Number(m.dataset['modo']));
      const a = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-atr]'); // claude---(painel-j)
      if (a && !a.disabled) this.aoAtributo(a.dataset['atr'] as 'atk' | 'def' | 'sta', a.dataset['acao'] as 'menos' | 'mais' | 'padrao');
    });
  }

  // claude---(selecao-atributos) `atr`: ATK/DEF/STA no modo e com o ajuste (atributos.ts); entram na chave de redesenho
  mostrar(f: Ficha, foto: string, modo: number, atr: AtributosDaFicha | null = null): void {
    const chave = `${f.id}|${modo}|${foto.length}|${f.trocaRpm.join(',')}|${chaveAtributos(atr)}`;
    if (chave === this.chave) return;
    this.chave = chave;
    const l = LADO[this.lado];
    const tag = this.lado === 0 ? `${l.tag}<small>${l.cor} · ESCOLHEU</small>` : `<small>${l.cor} · ESCOLHEU</small>${l.tag}`;
    const chips = [`<span class="chip ${f.tipo}">${NOME_TIPO[f.tipo]}</span>`, `<span class="chip">giro à ${f.sentido}</span>`,
      ...(f.quatroD ? ['<span class="chip">4D</span>'] : [])];
    if (this.lado === 1) chips.reverse();
    const pecas = f.pecas.map((p) => `<tr><td>${p.rotulo}</td><td>${p.nome === null
      ? '<span class="vaz">não tem (fundo 4D)</span>' : `${p.nome} · ${num(p.massaG)} g`}</td></tr>`).join('');
    const troca = f.trocaRpm.length === 0 ? '' : `<div class="nota"><b>TROCA AUTOMÁTICA DE PONTA</b>Abaixo de
      ${f.trocaRpm.map((r) => `${r}`).join(' e ')} rpm, pelo giro (sem tecla); o HUD marca na barra.</div>`;
    const modos = f.modos.length === 0 ? '' : `<div class="modos">${f.modos.map((m, i) =>
      `<div data-modo="${i}" class="${i === modo ? 'on' : ''}">${m}</div>`).join('')}</div><div class="kk"><kbd>${l.k}</kbd> ou clique troca o modo</div>`;
    this.raiz.innerHTML = `<div class="tag">${tag}</div><div class="foto"><img alt="" src="${foto}"></div>
      <div class="nome">${f.nome}<span>${f.combo}</span></div><div class="chips">${chips.join('')}</div>${htmlAtributos(atr, true)}
      <table class="pecas">${pecas}</table>
      <div class="massa"><i>soma das peças de data/parts · altura da roda ${num(f.alturaDaRodaMm)} mm</i><b>${num(f.massaG)}<small> g</small></b></div>
      ${troca}${modos}<div class="pronto">${l.tag} PRONTO!</div>`;
  }
}
