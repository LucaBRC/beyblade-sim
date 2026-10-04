// claude---(painel-b)
// O Avançado (recolhido por padrão): os sliders técnicos por categoria (categorias.ts). Cada um com o nome legível, a chave técnica em
// letra pequena, a faixa, o valor, a marca do valor padrão do preset (com o botão que volta só ele) e a descrição curta, tirada da
// fonte em data/arcade.ts. O hover traz o texto longo de textos.ts. Chave desligada no preset: travada, "não existe neste modo".
import { comDica } from './dica.ts';
import { el, sobreTrilho } from './dom.ts';
import type { EstadoJanela } from './estado-janela.ts';
import { agruparPorCategoria, nomeLegivel } from './categorias.ts';
import { formatar, siDe } from './modelo.ts';
import type { Slider } from './modelo.ts';
import { pedirEstado } from './protocolo.ts';
import type { Mensagem } from './protocolo.ts';

interface Linha { s: Slider; raiz: HTMLElement; entrada: HTMLInputElement; valor: HTMLElement; aviso: HTMLElement; padrao: HTMLElement; volta: HTMLButtonElement }

export class Avancado {
  private readonly linhas: Linha[] = [];
  private readonly titulo: HTMLElement;

  constructor(raiz: HTMLElement, e: EstadoJanela, enviar: (m: Mensagem[]) => void) {
    this.titulo = raiz.querySelector('summary .quantos') as HTMLElement;
    const tecnicos = e.sliders.filter((s) => !s.chave.startsWith('controles.') && s.chave !== 'arcade.oficina.ligado' && !s.chave.startsWith('arcade.partida.')); // claude---(batalha-serie-relogio) // claude---(painel-b) os interruptores dos golpes moram na seção Em teste claude---(oficina-tela) e o da Oficina
    this.titulo.textContent = `${tecnicos.length} botões técnicos`;
    const corpo = el('div', 'av-corpo');
    for (const g of agruparPorCategoria(tecnicos)) {
      const secao = el('section', 'av-grupo');
      secao.append(el('h4', '', g.categoria));
      for (const s of g.sliders) secao.append(this.linha(s, e, enviar));
      corpo.append(secao);
    }
    raiz.append(corpo);
  }

  private linha(s: Slider, e: EstadoJanela, enviar: (m: Mensagem[]) => void): HTMLElement {
    const nomeVisivel = nomeLegivel(s); // claude---(painel-b)
    const raiz = comDica(el('div', 'av-linha'), s.descricao, nomeVisivel);
    const valor = el('span', 'valor', formatar(s, s.valorSi));
    const volta = el('button', 'volta', 'padrão');
    volta.type = 'button';
    const topo = el('div', 'topo');
    topo.append(el('span', 'nome', nomeVisivel), el('code', 'chave', s.chave), el('span', 'marca', 'alterado'), valor, volta);
    const entrada = el('input', 'slider');
    entrada.type = 'range'; entrada.min = String(s.min); entrada.max = String(s.max); entrada.step = String(s.passo);
    const padrao = el('span', 'padrao-marca');
    padrao.title = 'valor de partida do preset';
    const trilho = el('div', 'trilho-ctl');
    trilho.append(entrada, padrao);
    const aviso = el('span', 'aviso');
    const faixa = el('div', 'faixa');
    faixa.append(el('span', '', formatar(s, s.minSi)), aviso, el('span', '', formatar(s, s.maxSi)));
    raiz.append(topo, trilho, faixa, el('p', 'muda', s.fonte || 'sem fonte registrada'));
    entrada.addEventListener('pointerdown', () => { e.arrastando = true; });
    entrada.addEventListener('input', () => enviar(e.mudar(s.chave, siDe(s, Number(entrada.value)))));
    entrada.addEventListener('change', () => { e.arrastando = false; enviar([...e.mudar(s.chave, siDe(s, Number(entrada.value))), pedirEstado()]); });
    volta.addEventListener('click', () => enviar(e.voltar([s.chave])));
    this.linhas.push({ s, raiz, entrada, valor, aviso, padrao, volta });
    return raiz;
  }

  atualizar(e: EstadoJanela): void {
    for (const l of this.linhas) {
      const off = e.desligados.has(l.s.chave), v = e.valores[l.s.chave], p = e.padroes[l.s.chave];
      l.raiz.classList.toggle('desligado', off);
      l.raiz.classList.toggle('alterado', e.mudouDoPadrao(l.s.chave));
      l.entrada.disabled = off;
      l.volta.disabled = off || !e.mudouDoPadrao(l.s.chave);
      l.aviso.textContent = off ? 'não existe neste modo' : l.s.salva ? '' : 'não salvo pela janela';
      if (v !== undefined && !e.arrastando) l.entrada.value = String(v * l.s.fator);
      if (v !== undefined) l.valor.textContent = formatar(l.s, v);
      l.padrao.style.display = p === undefined || off ? 'none' : '';
      if (p !== undefined) l.padrao.style.left = sobreTrilho((p - l.s.minSi) / (l.s.maxSi - l.s.minSi));
    }
  }
}
