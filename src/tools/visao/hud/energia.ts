// claude---(controles-manuais)
// A barra de energia dos golpes manuais de um lado (embaixo da barra de giro do HUD novo) e o aviso curto do golpe em uso: fina, com uma marca
// no custo de cada golpe (Desvio, Bloqueio, Investida) e um selo com o nome do golpe enquanto a janela dele está aberta (ele pulsa quando o golpe
// começa). Sem golpes na rodada (Realista, física pura, replay), some. Só lê o estado dos controles; não escreve nele.
import type { EstadoControles, FaseInvestida } from '../../../game/controles-tipos.ts';
import type { NomeGolpe } from '../../../sim/comandos.ts';
import { classe, el, texto } from '../selecao/dom.ts';

export const NOME_GOLPE: Readonly<Record<NomeGolpe, string>> = { investida: 'INVESTIDA', bloqueio: 'BLOQUEIO', desvio: 'DESVIO' };
/** claude---(controles-manuais) o texto de cada fase da Investida no selo */
export const NOME_FASE: Readonly<Record<FaseInvestida, string>> = { preparando: 'PREPARANDO', investindo: 'INVESTINDO', recuperando: 'RECUPERANDO' };
type Custos = Readonly<Partial<Record<NomeGolpe, number>>>; // claude---(gameplay-v2) só os golpes ligados
/** s de sim que o aviso "sem energia" fica na tela */
const AVISO_RECUSA_S = 1;

export class EnergiaLado {
  readonly raiz: HTMLDivElement;
  private readonly lado: 0 | 1;
  private readonly enche: HTMLElement;
  private readonly selo: HTMLSpanElement;
  private ultimoTick = -1;

  constructor(lado: 0 | 1) {
    this.lado = lado;
    this.raiz = el('div', `energia l${lado + 1}`);
    const faixa = el('div', 'faixa');
    this.enche = el('i');
    faixa.append(this.enche);
    this.selo = el('span', 'selo');
    this.raiz.append(faixa, this.selo);
    this.raiz.style.display = 'none';
  }

  /** `custos`: as marcas (uma vez por rodada); `tick` e `dt`: o relógio do sim, para o aviso de recusa. */
  novaRodada(custos: Custos | null): void {
    this.raiz.style.display = custos ? '' : 'none';
    this.ultimoTick = -1;
    const faixa = this.raiz.firstElementChild as HTMLElement;
    for (const m of faixa.querySelectorAll('.mc')) m.remove();
    if (!custos) return;
    for (const [g, c] of Object.entries(custos)) {
      const mc = el('div', 'mc');
      mc.style[this.lado === 0 ? 'left' : 'right'] = `${100 * c}%`;
      mc.title = NOME_GOLPE[g as NomeGolpe];
      faixa.append(mc);
    }
  }

  quadro(e: EstadoControles | null, custos: Custos | null, tick: number, dt: number): void {
    if (!e || !custos) return;
    const barra = e.barra[this.lado], golpe = e.golpe[this.lado];
    this.enche.style.width = `${(100 * barra).toFixed(1)}%`;
    classe(this.raiz, 'cheia', barra >= Math.min(...Object.values(custos)) - 1e-9); // claude---(gameplay-v2) o golpe mais barato dos ligados
    const recusa = e.recusa && e.recusa.lado === this.lado && (tick - e.recusa.tick) * dt < AVISO_RECUSA_S ? e.recusa : null;
    // claude---(controles-manuais)
    const fase = e.fase[this.lado], errou = fase === 'recuperando' && e.investidaFim?.lado === this.lado && !e.investidaFim.acertou;
    texto(
      this.selo,
      golpe ? (fase ? `${NOME_GOLPE[golpe]} · ${NOME_FASE[fase]}${errou ? ' (ERROU)' : ''}` : NOME_GOLPE[golpe]) : recusa ? recusa.motivo.toUpperCase() : ''
    );
    this.selo.dataset.fase = fase ?? '';
    classe(this.selo, 'on', golpe !== null);
    classe(this.selo, 'no', golpe === null && recusa !== null);
    if (e.ultimo && e.ultimo.lado === this.lado && e.ultimo.tick !== this.ultimoTick) { // o golpe começou: o selo pulsa (reinicia a animação)
      this.ultimoTick = e.ultimo.tick;
      this.selo.classList.remove('pulsa');
      void this.selo.offsetWidth;
      this.selo.classList.add('pulsa');
    }
  }
}
