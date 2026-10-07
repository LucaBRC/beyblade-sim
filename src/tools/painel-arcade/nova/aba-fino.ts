// claude---(janela-j)
// A aba "Fino" (mockup C): os sete controles nomeados (controles-nomeados.ts, o mesmo mapa da J de hoje), cada um com a miniatura do gráfico do que
// ele faz, o campo numérico livre (o valor da chave principal em unidade de jogo), o slider com as posições nomeadas, a marca do padrão do preset e
// o ↺ que volta só aquele controle. Clicar ou mexer abre o cartão flutuante com o gráfico grande. O estado é o `EstadoJanela` (um dono só).
import { CONTROLES, maxX } from '../controles-nomeados.ts';
import type { Controle } from '../controles-nomeados.ts';
import { comDica } from '../dica.ts';
import { el, sobreTrilho } from '../dom.ts';
import type { EstadoJanela } from '../estado-janela.ts';
import { num } from '../estimativas.ts';
import { pedirEstado } from '../protocolo.ts';
import type { Mensagem } from '../protocolo.ts';
import { siDe } from '../modelo.ts';
import { CartaoFlutuante } from './cartao-flutuante.ts';
import { desenharGrafico } from './grafico-svg.ts';
import { graficoDe } from './graficos.ts';

/** a unidade do campo de cada controle (a da chave principal, em palavras de jogo) */
const UNIDADE: Readonly<Record<string, string>> = {
  duracao: '× giro', forca: 'N', dano: '', gasto: '× ponta', ringout: 'atração N', // claude---(opcoes-j)
  cambaleio: 'eixo /s', velocidade: '×',
};
const CASAS: Readonly<Record<string, number>> = { forca: 0, dano: 0, cambaleio: 0 };

interface Linha {
  c: Controle; raiz: HTMLElement; trilho: HTMLInputElement; campo: HTMLInputElement; spark: HTMLElement; volta: HTMLButtonElement; padrao: HTMLElement;
  posicoes: HTMLElement[];
}

export class AbaFino {
  private readonly linhas: Linha[] = [];
  private escolhido: string = CONTROLES[0]!.id;

  private readonly e: EstadoJanela;
  private readonly enviar: (m: Mensagem[]) => void;
  private readonly voo: CartaoFlutuante;

  constructor(raiz: HTMLElement, e: EstadoJanela, enviar: (m: Mensagem[]) => void, voo: CartaoFlutuante) {
    this.e = e; this.enviar = enviar; this.voo = voo;
    for (const c of CONTROLES) raiz.append(this.montar(c));
  }

  private montar(c: Controle): HTMLElement {
    const e = this.e, n = maxX(c), s = e.sliders.find((x) => x.chave === c.chaves[0]);
    const caixa = comDica(el('div', 'aj'), c.muda, c.nome);
    caixa.dataset.busca = `${c.nome} ${c.muda} ${c.chaves.join(' ')}`;
    const alt = el('span', 'alt'), spark = el('span', 'spark'), volta = el('button', 'volta', '↺'), campo = el('input', 'campo-num');
    campo.type = 'text'; campo.inputMode = 'decimal'; campo.title = 'digite qualquer valor; a chave principal do controle muda e a posição acompanha';
    volta.type = 'button'; volta.title = 'volta só este ajuste ao padrão do preset';
    const unidade = el('u', '', UNIDADE[c.id] ?? ''), cx = el('div', 'cx');
    cx.append(campo, unidade);
    const l1 = el('div', 'l1');
    l1.append(alt, el('span', 'nome', c.nome), spark, cx, volta);
    const trilho = el('input', 'slider'), padrao = el('span', 'pad'), pos = el('div', 'pos'), faixa = el('div', 'trilho-j');
    trilho.type = 'range'; trilho.min = '0'; trilho.max = String(n); trilho.step = '0.01';
    faixa.append(trilho, padrao);
    const posicoes = c.posicoes.map((p, i) => {
      const t = el('span', '', p.nome);
      t.style.left = i === 0 ? '0' : sobreTrilho(i / n);
      pos.append(t);
      return t;
    });
    caixa.append(l1, faixa, pos);
    const escolher = (): void => { this.escolhido = c.id; this.atualizar(e); };
    caixa.addEventListener('click', (ev) => { if (!(ev.target as Element).closest('input,button')) escolher(); });
    trilho.addEventListener('pointerdown', () => { e.arrastando = true; escolher(); });
    trilho.addEventListener('input', () => { escolher(); this.enviar(e.aplicarControle(c, Number(trilho.value))); });
    trilho.addEventListener('change', () => { e.arrastando = false; this.enviar(e.aplicarControle(c, Number(trilho.value), true)); });
    campo.addEventListener('focus', escolher);
    campo.addEventListener('change', () => {
      const x = Number(campo.value.replace(',', '.'));
      if (s && campo.value.trim() !== '' && Number.isFinite(x)) this.enviar([...e.mudar(c.chaves[0]!, siDe(s, x)), pedirEstado()]);
    });
    volta.addEventListener('click', () => this.enviar(e.voltar(c.chaves)));
    this.linhas.push({ c, raiz: caixa, trilho, campo, spark, volta, padrao, posicoes });
    return caixa;
  }

  atualizar(e: EstadoJanela): void {
    let alvo: Linha | undefined;
    for (const l of this.linhas) {
      const c = l.c, total = e.travadoDe(c) === 'total', mudou = e.controleMudou(c), x = e.posicao(c), p = e.posicaoPadrao(c);
      l.raiz.classList.toggle('alterado', mudou);
      l.raiz.classList.toggle('travado', total);
      l.raiz.classList.toggle('sel', this.escolhido === c.id);
      l.trilho.disabled = total; l.campo.disabled = total; l.volta.disabled = total || !mudou;
      if (!e.arrastando) l.trilho.value = String(x);
      const v0 = e.valores[c.chaves[0]!] ?? 0;
      if (document.activeElement !== l.campo) l.campo.value = total ? '—' : num(v0, CASAS[c.id] ?? (v0 >= 10 ? 0 : 2));
      l.padrao.style.display = p === null || total ? 'none' : '';
      if (p !== null) l.padrao.style.left = sobreTrilho(p / maxX(c));
      l.posicoes.forEach((t, i) => t.classList.toggle('cur', Math.round(x) === i));
      const g = graficoDe(c, e.valores, e.padroes, e.desligados);
      l.spark.replaceChildren(desenharGrafico(g, 100, 26, false, mudou));
      if (this.escolhido === c.id) alvo = l;
    }
    if (alvo && !alvo.raiz.hidden && alvo.raiz.offsetParent !== null) {
      this.voo.mostrar(alvo.c.nome, graficoDe(alvo.c, e.valores, e.padroes, e.desligados), e.controleMudou(alvo.c), alvo.raiz);
    } else this.voo.esconder();
  }

  /** O cartão só vale com a aba Fino à vista. */
  esconderVoo(): void { this.voo.esconder(); }
}
