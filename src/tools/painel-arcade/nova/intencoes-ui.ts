// claude---(janela-j)
// Os cartões de INTENÇÃO (mockup B) no topo da aba de gameplay: um ícone, o nome, a frase, o efeito em palavras (estimativa marcada "est.") e
// Menos / Hoje / Mais. Cada botão põe de uma vez as chaves reais da intenção (intencoes.ts) pelo `EstadoJanela` (que respeita o preset e a faixa).
// Embaixo, o "Detalhe" do cartão escolhido: o de → para de cada ajuste que ele mexe.
import { comDica } from '../dica.ts';
import { el } from '../dom.ts';
import type { EstadoJanela } from '../estado-janela.ts';
import { formatar } from '../modelo.ts';
import { pedirEstado } from '../protocolo.ts';
import type { Mensagem } from '../protocolo.ts';
import { textoDe } from '../textos.ts';
import { textoDaIntencao } from './busca.ts';
import { INTENCOES, chavesDe, estadoDaIntencao, passosDe, valoresDoPasso } from './intencoes.ts';
import type { EstadoIntencao, Intencao, Passo } from './intencoes.ts';

const ICONES: Readonly<Record<string, string>> = {
  ringout: '<circle cx="9" cy="12" r="6"/><path d="M15 12h7M19 8l3 4-3 4"/>', longas: '<circle cx="12" cy="13" r="8"/><path d="M12 8v5l3 2M9 3h6"/>',
  ataque: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>', parelho: '<path d="M12 3v18M5 21h14M5 8h14M5 8l-3 7h6zM19 8l-3 7h6z"/>',
  firme: '<path d="M3 12c3-6 5 6 9 0s6 6 9 0"/><path d="M12 3v3M12 18v3"/>', rapido: '<path d="M4 6l7 6-7 6zM13 6l7 6-7 6z"/>',
  notas: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', ima: '<path d="M5 3v8a7 7 0 0014 0V3M5 8h4M15 8h4"/>',
};
const PASSOS: readonly (readonly [Passo, string])[] = [['menos', 'Menos'], ['hoje', 'Hoje'], ['mais', 'Mais']];

interface Cartao { i: Intencao; raiz: HTMLElement; botoes: Map<Passo, HTMLButtonElement>; efeito: HTMLElement; tag: HTMLElement }

export class CartoesIntencao {
  private readonly cartoes: Cartao[] = [];
  private readonly detalhe = el('section', 'detalhe');
  private escolhida = INTENCOES[0]!.id;

  private readonly e: EstadoJanela;
  private readonly enviar: (m: Mensagem[]) => void;

  constructor(raiz: HTMLElement, e: EstadoJanela, enviar: (m: Mensagem[]) => void) {
    this.e = e; this.enviar = enviar;
    const grade = el('div', 'grade-int');
    for (const i of INTENCOES) grade.append(this.montar(i));
    raiz.append(grade, this.detalhe);
  }

  private montar(i: Intencao): HTMLElement {
    const dica = `${i.frase} Menos e Mais mexem em ${chavesDe(i).length} ajustes de uma vez; Hoje volta todos ao padrão do preset.`;
    const raiz = comDica(el('div', 'card'), dica, i.nome);
    raiz.dataset.busca = textoDaIntencao(i);
    const ico = el('span', 'ico'), topo = el('div', 'topo');
    ico.innerHTML = `<svg viewBox="0 0 24 24">${ICONES[i.id] ?? ''}</svg>`; // só os ícones escritos acima, sem texto de fora
    topo.append(ico, el('h3', '', i.nome));
    const frase = el('p', 'frase', i.frase);
    frase.dataset.destaque = i.frase;
    const efeito = el('div', 'efeito'), texto = el('span', 't'), tag = el('span', 'tag'), seg = el('div', 'seg'), botoes = new Map<Passo, HTMLButtonElement>();
    for (const [passo, nome] of PASSOS) {
      const b = el('button', '', nome);
      b.type = 'button';
      b.addEventListener('click', (ev) => { ev.stopPropagation(); this.escolhida = i.id; this.aplicar(i, passo); });
      botoes.set(passo, b); seg.append(b);
    }
    raiz.append(topo, frase, efeito, seg);
    raiz.addEventListener('click', () => { this.escolhida = i.id; this.atualizar(this.e); });
    this.cartoes.push({ i, raiz, botoes, efeito, tag });
    efeito.append(texto, tag);
    return raiz;
  }

  private aplicar(i: Intencao, passo: Passo): void {
    const alvo = valoresDoPasso(i, passo, this.e.padroes);
    this.enviar([...Object.entries(alvo).flatMap(([k, v]) => this.e.mudar(k, v)), pedirEstado()]);
  }

  atualizar(e: EstadoJanela): void {
    for (const c of this.cartoes) {
      const st = estadoDaIntencao(c.i, e.valores, e.padroes, e.desligados);
      c.raiz.classList.toggle('sel', this.escolhida === c.i.id);
      c.raiz.classList.toggle('ativo', st === 'menos' || st === 'mais');
      c.raiz.classList.toggle('travado', st === 'travado');
      const passos = passosDe(c.i, e.padroes);
      for (const [passo, b] of c.botoes) { b.classList.toggle('on', st === passo); b.disabled = st === 'travado'; b.hidden = !passos.includes(passo); }
      const texto = st === 'travado' ? 'não existe neste modo' : c.i.efeito(e.valores) + (c.i.estimativa ? ' est.' : '');
      c.efeito.firstElementChild!.textContent = texto;
      c.tag.className = `tag${st === 'parcial' ? ' parcial' : c.i.teste ? ' teste' : ''}`;
      c.tag.textContent = st === 'parcial' ? 'personalizado' : c.i.teste ? 'em teste' : '';
      c.tag.hidden = c.tag.textContent === '';
    }
    this.desenharDetalhe(e);
  }

  private desenharDetalhe(e: EstadoJanela): void {
    const c = this.cartoes.find((x) => x.i.id === this.escolhida) ?? this.cartoes[0]!, st = estadoDaIntencao(c.i, e.valores, e.padroes, e.desligados);
    const titulo = el('p', 'sec-tit', `Detalhe · ${c.i.nome}`);
    const so2 = !passosDe(c.i, e.padroes).includes('menos');
    const frases: Record<EstadoIntencao, string> = {
      hoje: `no padrão: escolha ${so2 ? '' : 'Menos ou '}Mais para ver o que muda`, parcial: 'você mexeu em algum destes depois do cartão',
      travado: 'este modo não tem estes ajustes', menos: 'cartão em "Menos"', mais: 'cartão em "Mais"',
    };
    titulo.append(el('i', '', frases[st]));
    const linhas = el('div', 'linhas');
    for (const k of chavesDe(c.i)) {
      const s = e.sliders.find((x) => x.chave === k), v = e.valores[k], p = e.padroes[k];
      if (!s || v === undefined || e.desligados.has(k)) continue;
      const m = el('div', 'mexe');
      m.append(el('span', '', textoDe(k).nome));
      if (p !== undefined && Math.abs(v - p) > 1e-9) m.append(el('span', 'de', formatar(s, p)), el('span', 'seta', '→'));
      m.append(el('span', 'para', formatar(s, v)));
      linhas.append(m);
    }
    const nota = c.i.teste ? 'Inclui itens em teste: desligam sozinhos ao escolher Hoje.' : 'Só ajustes do Arcade; tudo continua editável um a um.';
    this.detalhe.replaceChildren(titulo, linhas, el('p', 'rodape', nota));
  }
}
