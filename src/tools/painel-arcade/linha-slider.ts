// claude---(painel-j-limpeza)
// Uma linha de slider da janela: nome, valor, a faixa, a marca do padrão do preset (com o botão que volta só ela) e a linha curta escrita
// para o dono. A chave técnica não aparece na linha, só no título do hover. Serve ao Avançado e aos números do Em teste.
// Chave desligada no preset: travada, "não existe neste modo"; chave que o Atributos v3 anula: apagada, "não vale com Atributos v3 ligado".
import { comDica } from './dica.ts';
import { el, sobreTrilho } from './dom.ts';
import { anuladaPeloV3, avisoAnulada } from './em-teste.ts'; // claude---(atributos-v4) avisoAnulada
import type { EstadoJanela } from './estado-janela.ts';
import { foraDaMedida } from '../painel/faixa-ui.ts'; // claude---(configs-livres)
import { formatar, siDe } from './modelo.ts';
import type { Slider } from './modelo.ts';
import { pedirEstado } from './protocolo.ts';
import type { Mensagem } from './protocolo.ts';

export class LinhaSlider {
  readonly raiz: HTMLElement;
  private readonly entrada: HTMLInputElement;
  private readonly campo: HTMLInputElement; // claude---(configs-livres) aceita qualquer valor digitado, mesmo fora do slider
  private readonly s: Slider;
  private readonly valor: HTMLElement;
  private readonly aviso: HTMLElement;
  private readonly padrao: HTMLElement;
  private readonly volta: HTMLButtonElement;

  /** `nome` e `curta` saem de textos.ts (ou do item do Em teste); o hover traz a descrição inteira. */
  constructor(s: Slider, e: EstadoJanela, enviar: (m: Mensagem[]) => void, nome: string, curta: string, descricao: string) {
    this.s = s;
    this.raiz = comDica(el('div', 'av-linha'), descricao, `${nome} · ${s.chave}`);
    this.valor = el('span', 'valor', formatar(s, s.valorSi));
    this.volta = el('button', 'volta', 'padrão');
    this.volta.type = 'button';
    const topo = el('div', 'topo');
    this.campo = el('input', 'campo');
    this.campo.type = 'number'; this.campo.step = 'any';
    this.campo.title = 'digite qualquer valor (mesmo fora do slider); fora da faixa medida o jogo avisa, mas usa';
    topo.append(el('span', 'nome', nome), el('span', 'marca', 'alterado'), this.valor, this.campo, this.volta);
    this.entrada = el('input', 'slider');
    this.entrada.type = 'range'; this.entrada.min = String(s.uiMin); this.entrada.max = String(s.uiMax);
    this.entrada.step = String(s.passo); // claude---(configs-livres) o slider vai além da faixa medida (faixa-ui.ts)
    this.padrao = el('span', 'padrao-marca');
    this.padrao.title = 'valor de partida do preset';
    const trilho = el('div', 'trilho-ctl');
    trilho.append(this.entrada, this.padrao);
    this.aviso = el('span', 'aviso');
    const faixa = el('div', 'faixa');
    faixa.append(el('span', '', formatar(s, s.uiMin / s.fator)), this.aviso, el('span', '', formatar(s, s.uiMax / s.fator))); // claude---(configs-livres)
    this.raiz.append(topo, trilho, faixa, el('p', 'muda', curta));
    this.entrada.addEventListener('pointerdown', () => { e.arrastando = true; });
    this.entrada.addEventListener('input', () => enviar(e.mudar(s.chave, siDe(s, Number(this.entrada.value)))));
    this.entrada.addEventListener('change', () => { e.arrastando = false; enviar([...e.mudar(s.chave, siDe(s, Number(this.entrada.value))), pedirEstado()]); });
    this.campo.addEventListener('change', () => {
      const x = Number(this.campo.value.replace(',', '.'));
      if (this.campo.value.trim() !== '' && Number.isFinite(x)) enviar([...e.mudar(s.chave, siDe(s, x)), pedirEstado()]);
    });
    this.volta.addEventListener('click', () => enviar(e.voltar([s.chave])));
  }

  atualizar(e: EstadoJanela): void {
    const s = this.s, off = e.desligados.has(s.chave), v = e.valores[s.chave], p = e.padroes[s.chave], anulada = !off && anuladaPeloV3(s.chave, e.valores);
    this.raiz.classList.toggle('desligado', off);
    this.raiz.classList.toggle('anulado', anulada);
    this.raiz.classList.toggle('alterado', e.mudouDoPadrao(s.chave));
    this.entrada.disabled = off;
    this.volta.disabled = off || !e.mudouDoPadrao(s.chave);
    const fora = v !== undefined && foraDaMedida(v, s.minSi, s.maxSi), medida = `faixa medida ${formatar(s, s.minSi)} a ${formatar(s, s.maxSi)}`;
    this.raiz.classList.toggle('fora', !off && fora); // claude---(configs-livres)
    this.aviso.textContent = off ? 'não existe neste modo' : anulada ? avisoAnulada(s.chave, e.valores) : fora ? `fora da faixa medida (${medida})`
      : !s.salva ? 'não salvo pela janela' : s.uiMin === s.min && s.uiMax === s.max ? '' : medida;
    if (v !== undefined && !e.arrastando) this.entrada.value = String(v * s.fator);
    if (v !== undefined && document.activeElement !== this.campo) this.campo.value = String(+(v * s.fator).toPrecision(6));
    if (v !== undefined) this.valor.textContent = formatar(s, v);
    this.padrao.style.display = p === undefined || off ? 'none' : '';
    if (p !== undefined) this.padrao.style.left = sobreTrilho((p * s.fator - s.uiMin) / (s.uiMax - s.uiMin));
  }
}
