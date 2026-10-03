// claude---(selecao-hud)
// Um lado do topo do HUD novo (mockup extra-hud): nome e combo, barra de giro na ESCALA_RPM com as marcas de troca de
// ponta lidas da spec, rpm, tipo, ponta ativa e modo (K). O quadro só troca texto e largura.
import type { TipoBey } from '../../../content/tipos.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import { giro } from '../../../sim/corpo.ts';
import type { Corpo } from '../../../sim/corpo.ts';
import { pontaAtiva } from '../../../sim/ponta-ativa.ts';
import { NOME_FORMA } from '../hud.ts';
import { NOME_TIPO, separarNome } from '../selecao/ficha.ts';
import { classe, el, texto } from '../selecao/dom.ts';
import { fracaoDaBarra, marcasDeTroca, rpmDe } from './marcas.ts';

export class BarraLado {
  readonly raiz: HTMLDivElement;
  private readonly lado: 0 | 1;
  private readonly nm: HTMLDivElement;
  private readonly enche: HTMLElement;
  private readonly gauge: HTMLDivElement;
  private readonly rpm: HTMLElement;
  private readonly rpmNum: HTMLSpanElement;
  private readonly tipo: HTMLSpanElement;
  private readonly ponta: HTMLSpanElement;
  private readonly modo: HTMLSpanElement;
  private readonly fora: HTMLSpanElement;
  private marcas: number[] = [];

  constructor(lado: 0 | 1) {
    this.lado = lado;
    this.raiz = el('div', `lado l${lado + 1}`);
    this.nm = el('div', 'nm');
    this.gauge = el('div', 'gauge');
    this.enche = el('i');
    this.gauge.append(this.enche);
    const lin = el('div', 'lin');
    this.rpm = el('span', 'rpm');
    this.rpmNum = el('span');
    this.rpm.append(this.rpmNum, el('small', '', 'rpm'));
    this.tipo = el('span', 'bd');
    this.ponta = el('span', 'bd y');
    this.modo = el('span', 'bd y');
    this.fora = el('span', 'bd fora');
    const itens = [this.rpm, this.tipo, this.ponta, this.modo, this.fora];
    lin.append(...(lado === 0 ? itens : itens.reverse()));
    this.raiz.append(this.nm, this.gauge, lin);
  }

  /** Rodada nova: nome, tipo e as marcas da spec compilada (com o modo do lado). */
  novaRodada(spec: BeySpec, tipo: TipoBey | null): void {
    const { nome, combo } = separarNome(spec.nome);
    this.nm.innerHTML = this.lado === 0 ? `${nome}<small>${combo}</small>` : `<small>${combo}</small>${nome}`;
    texto(this.tipo, tipo ? NOME_TIPO[tipo] : '');
    this.tipo.className = `bd ${tipo ?? ''}`;
    this.marcas = marcasDeTroca(spec);
    for (const m of this.gauge.querySelectorAll('.mk')) m.remove();
    for (const rpm of this.marcas) {
      const mk = el('div', 'mk');
      mk.style[this.lado === 0 ? 'left' : 'right'] = `${100 * fracaoDaBarra(rpm)}%`;
      mk.append(el('span', '', `${rpm} rpm`));
      this.gauge.append(mk);
    }
  }

  /** `tick`: no tick 0 ninguém foi lançado ainda (inativo não é FORA) */
  quadro(c: Corpo, modo: string, tick: number): void {
    const rpm = c.ativo ? rpmDe(Math.abs(giro(c))) : 0;
    this.enche.style.width = `${(100 * fracaoDaBarra(rpm)).toFixed(1)}%`;
    texto(this.rpmNum, Math.round(rpm).toLocaleString('pt-BR').replace('.', '\u2009'));
    if (this.marcas.length > 0) {
      const p = pontaAtiva(c);
      const forma = NOME_FORMA[p.forma] ?? p.forma;
      texto(this.ponta, p.troca ? `ponta ${forma} · troca a ${Math.round(rpmDe(p.troca.abaixoDe))}` : `ponta ${forma}`);
    } else texto(this.ponta, '');
    texto(this.modo, modo ? `modo ${modo}` : '');
    texto(this.fora, c.ativo || tick === 0 ? '' : 'FORA');
  }
}
