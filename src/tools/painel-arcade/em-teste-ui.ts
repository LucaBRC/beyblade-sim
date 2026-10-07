// claude---(painel-b)
// A seção "Em teste" do Arcade: as novidades (em-teste.ts) em grupos com título. Cada uma tem o interruptor (ou, no modelo dos
// status, botões de escolha) com o nome e a frase; os números dela ficam logo abaixo (linha-slider.ts). Fora do Arcade o interruptor trava
// com "não existe neste modo". Itens cuja chave o catálogo não tem (novidade que ainda não entrou no master) nem aparecem.
// claude---(painel-j-limpeza) sem a data nem o "Desligado = como era antes" em cada linha (o subtítulo da seção diz uma vez); a chave só no hover.
import { comDica } from './dica.ts';
import { el } from './dom.ts';
import { EM_TESTE, GRUPOS_TESTE, anuladaPeloV3, avisoAnulada, ligadoEm } from './em-teste.ts'; // claude---(atributos-v4) avisoAnulada
import type { ItemTeste, OpcaoTeste } from './em-teste.ts'; // claude---(ux-efeitos) OpcaoTeste
import type { EstadoJanela } from './estado-janela.ts';
import { LinhaSlider } from './linha-slider.ts';
import { pedirEstado } from './protocolo.ts';
import type { Mensagem } from './protocolo.ts';
import { curtaDe, textoDe } from './textos.ts';

/** claude---(ux-efeitos) uma linha da lista de opções: o nome em negrito e a frase dele */
const linhaDaOpcao = (o: OpcaoTeste): HTMLElement => {
  const l = el('div', 'muda');
  l.append(el('b', '', o.nome), el('span', '', `: ${o.frase}`));
  return l;
};

interface Linha {
  i: ItemTeste; raiz: HTMLElement; chave: HTMLInputElement | null; botoes: Map<number, HTMLButtonElement>; estado: HTMLElement; aviso: HTMLElement;
  numeros: Atualizavel[]
}

/** o que a linha do Em teste redesenha: um slider (LinhaSlider) */
interface Atualizavel { readonly raiz: HTMLElement; atualizar(e: EstadoJanela): void }

export class EmTeste {
  private readonly linhas: Linha[] = [];

  constructor(raiz: HTMLElement, e: EstadoJanela, enviar: (m: Mensagem[]) => void) {
    const tem = (k: string): boolean => e.sliders.some((s) => s.chave === k);
    for (const g of GRUPOS_TESTE) {
      const itens = EM_TESTE.filter((i) => i.grupo === g.id && tem(i.chave));
      if (itens.length === 0) continue;
      const secao = el('section', 'teste-grupo');
      const titulo = el('h3', '', g.titulo);
      titulo.append(el('span', 'sub', g.sub));
      secao.append(titulo);
      for (const i of itens) secao.append(this.linha(i, e, enviar, tem));
      raiz.append(secao);
    }
  }

  private linha(i: ItemTeste, e: EstadoJanela, enviar: (m: Mensagem[]) => void, tem: (k: string) => boolean): HTMLElement {
    const bloco = el('div', 'teste-bloco');
    if (i.soNumero) { // sem interruptor: só o slider, com o nome e a frase da novidade
      const n = new LinhaSlider(e.sliders.find((x) => x.chave === i.chave)!, e, enviar, i.nome, i.frase, i.frase);
      bloco.append(n.raiz);
      const aoLado = this.numeros(i, e, enviar, tem, bloco); // claude---(janela-j) os números de uma novidade só-número (o coice base)
      this.linhas.push({ i, raiz: bloco, chave: null, botoes: new Map(), estado: el('span', ''), aviso: el('span', ''), numeros: [n, ...aoLado] });
      return bloco;
    }
    const linha = comDica(el(i.opcoes ? 'div' : 'label', 'teste'), i.frase, `${i.nome} · ${i.chave}`);
    const texto = el('div', 'teste-texto'), estado = el('span', 'teste-estado'), aviso = el('span', 'aviso'), topo = el('div', 'topo');
    topo.append(el('b', 'nome', i.nome), estado);
    texto.append(topo, el('p', 'muda', i.frase));
    if (i.aviso) texto.append(el('p', 'aviso-plano', i.aviso));
    texto.append(aviso);
    let chave: HTMLInputElement | null = null;
    const botoes = new Map<number, HTMLButtonElement>();
    if (!i.opcoes) {
      chave = el('input', 'interruptor');
      chave.type = 'checkbox';
      chave.addEventListener('change', () => enviar(e.alternarEmTeste(i)));
      linha.append(chave);
    }
    linha.append(texto);
    if (i.opcoes) {
      const grupo = el('div', 'opcoes');
      for (const o of i.opcoes) {
        const b = comDica(el('button', 'opcao', o.nome), `${o.nome}: ${o.frase}`);
        b.type = 'button';
        b.addEventListener('click', () => enviar([...e.mudar(i.chave, o.valor), pedirEstado()]));
        botoes.set(o.valor, b);
        grupo.append(b);
      }
      const paragrafo = el('p', 'muda', i.opcoes.map((o) => `${o.valor} = ${o.nome.toLowerCase()}: ${o.frase}.`).join(' '));
      texto.append(grupo, ...(i.lista ? i.opcoes.map(linhaDaOpcao) : [paragrafo])); // claude---(ux-efeitos) a lista dos efeitos
    }
    bloco.append(linha);
    const numeros = this.numeros(i, e, enviar, tem, bloco);
    const l: Linha = { i, raiz: linha, chave, botoes, estado, aviso, numeros };
    this.linhas.push(l);
    return bloco;
  }

  /** claude---(janela-j) os números que ficam sob a linha (texto próprio em textos.ts); só os que o catálogo tem. */
  private numeros(i: ItemTeste, e: EstadoJanela, enviar: (m: Mensagem[]) => void, tem: (k: string) => boolean, bloco: HTMLElement): Atualizavel[] {
    const lista: Atualizavel[] = [];
    for (const k of i.numeros ?? []) {
      if (!tem(k)) continue;
      const t = textoDe(k), n = new LinhaSlider(e.sliders.find((x) => x.chave === k)!, e, enviar, t.nome, curtaDe(k), t.descricao);
      n.raiz.classList.add('teste-numero');
      lista.push(n);
      bloco.append(n.raiz);
    }
    return lista;
  }

  atualizar(e: EstadoJanela): void {
    for (const l of this.linhas) {
      const off = e.desligados.has(l.i.chave), on = !off && ligadoEm(l.i, e.valores[l.i.chave]), anulada = !off && anuladaPeloV3(l.i.chave, e.valores);
      if (l.chave) { l.chave.checked = on; l.chave.disabled = off; }
      for (const [valor, b] of l.botoes) {
        const atual = Math.round(e.valores[l.i.chave] ?? 0) === valor;
        b.classList.toggle('ligado', atual);
        b.disabled = off;
      }
      l.raiz.classList.toggle('travado', off);
      l.raiz.classList.toggle('ligado', on);
      l.raiz.classList.toggle('anulado', anulada);
      l.estado.textContent = off ? '—' : on ? 'LIGADO' : 'desligado';
      l.aviso.textContent = off ? 'não existe neste modo' : anulada ? avisoAnulada(l.i.chave, e.valores) : ''; // claude---(atributos-v4)
      for (const n of l.numeros) n.atualizar(e);
    }
  }
}
