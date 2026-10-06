// claude---(janela-j)
// Uma linha da aba Dev: o ajuste do F1 com slider, campo numérico LIVRE (o mesmo `faixaUi` do F1: o slider vai além da faixa medida, o campo aceita
// qualquer valor, "fora da faixa medida" é só aviso), a marca do padrão, o ↺ e a marca "alterado". Chave só leitura mostra o valor e nada mais.
// Cada linha nasce quando o grupo abre (são ~728): `atualizar` mexe só nas que existem.
import { comDica } from '../dica.ts';
import { el, sobreTrilho } from '../dom.ts';
import { fmt } from '../../painel/modelo.ts';
import type { DevAcoes } from './dev-acoes.ts';
import { foraDaFaixaMedida } from './dev-modelo.ts';
import type { Controle } from './dev-modelo.ts';

export class DevLinha {
  readonly raiz: HTMLElement;
  private readonly slider: HTMLInputElement | null = null;
  private readonly campo: HTMLInputElement | null = null;
  private readonly valor = el('span', 'valor');
  private readonly aviso = el('span', 'aviso');
  private readonly padrao = el('span', 'pad');
  private readonly volta = el('button', 'volta', '↺');
  private mexendo = false; // o dono está arrastando este slider: o estado que volta não o mexe

  private readonly c: Controle;
  private readonly acoes: DevAcoes;

  constructor(c: Controle, acoes: DevAcoes, aoMexer: () => void) {
    this.c = c; this.acoes = acoes;
    this.raiz = comDica(el('div', 'aj dev'), c.dica, c.chave);
    this.raiz.dataset.busca = `${c.chave} ${c.rotulo}`;
    const l1 = el('div', 'l1'), unidade = c.unidade ? el('u', '', c.unidade) : null;
    l1.append(el('span', 'alt'), el('span', 'nome', c.rotulo));
    if (!c.faixa) {
      this.raiz.classList.add('leitura');
      l1.append(this.valor, el('span', 'so-leitura', 'só leitura'));
      this.raiz.append(l1);
      return;
    }
    const f = c.faixa, cx = el('div', 'cx');
    this.campo = el('input', 'campo-num');
    this.campo.type = 'text'; this.campo.inputMode = 'decimal'; this.campo.title = 'digite qualquer valor, mesmo fora do slider';
    cx.append(this.campo); if (unidade) cx.append(unidade);
    this.volta.type = 'button'; this.volta.title = 'volta só este ajuste ao padrão';
    l1.append(cx, this.volta);
    this.slider = el('input', 'slider');
    this.slider.type = 'range'; this.slider.min = String(f.uiMin); this.slider.max = String(f.uiMax); this.slider.step = String(f.passo);
    const trilho = el('div', 'trilho-j');
    trilho.append(this.slider, this.padrao);
    this.raiz.append(l1, trilho, this.aviso);
    this.slider.addEventListener('pointerdown', () => { this.mexendo = true; acoes.arrastar(true); });
    this.slider.addEventListener('input', () => { acoes.mudar(c, Number(this.slider!.value)); aoMexer(); });
    this.slider.addEventListener('change', () => { this.mexendo = false; acoes.arrastar(false); });
    this.campo.addEventListener('change', () => {
      const x = Number(this.campo!.value.replace(',', '.'));
      if (this.campo!.value.trim() !== '' && Number.isFinite(x)) { acoes.mudar(c, x); aoMexer(); }
    });
    this.volta.addEventListener('click', () => { acoes.voltar(c.chave); aoMexer(); });
  }

  atualizar(): void {
    const c = this.c, a = this.acoes, v = a.valor(c), off = a.desligada(c.chave), mudou = a.alterado(c);
    this.raiz.classList.toggle('alterado', mudou);
    this.raiz.classList.toggle('travado', off);
    if (!this.slider || !this.campo || !c.faixa) { this.valor.textContent = `${fmt(v * c.fator)}${c.unidade ? ` ${c.unidade}` : ''}`; return; }
    this.slider.disabled = off; this.campo.disabled = off; this.volta.disabled = off || !mudou;
    if (!this.mexendo) this.slider.value = String(v * c.fator);
    if (document.activeElement !== this.campo) this.campo.value = fmt(v * c.fator);
    const fora = foraDaFaixaMedida(c, v);
    this.raiz.classList.toggle('fora', fora && !off);
    const u = c.unidade ? ` ${c.unidade}` : '';
    this.aviso.textContent = off ? 'não existe neste modo' : fora ? `fora da faixa medida (${fmt(c.faixa.min)} a ${fmt(c.faixa.max)}${u})` : '';
    this.padrao.style.left = sobreTrilho((a.padrao(c) * c.fator - c.faixa.uiMin) / (c.faixa.uiMax - c.faixa.uiMin));
  }
}
