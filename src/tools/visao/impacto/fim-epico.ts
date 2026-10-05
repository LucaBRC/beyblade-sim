// claude---(fim-epico)
// O fim de rodada encenado (opção ?fimEpico=1, desligada; só o desenho). Com ela, o look de impacto:
//  1. volta ao golpe que decidiu e o repassa na câmera lenta do fim (o mesmo do ?golpeFinal=1, golpe-final.ts);
//  2. dá a esse golpe a reação do nível fortíssimo, mesmo quando foi um toque: o que conta é a consequência (na tela de hoje
//     o tombo final vem quase sempre de um toque fraco num bey a ~5% do giro: docs/agentes/diagnostico-batalhas.md);
//  3. bate o anúncio grande ("RING OUT!", "SLEEP OUT!", "K.O.!") no centro quando o render chega no tick do fim, e só
//     depois libera a faixa do resultado (aviso-resultado.ts), para o texto não estragar o replay.
import type { Rodada } from '../batalha.ts';
import { LIMIARES_ARCADE } from './reacao.ts';
import { giro } from '../../../sim/corpo.ts';
import { GIRO_MINIMO } from '../../../sim/mundo.ts';

/** rad/s: tombar acima disso é nocaute (K.O.!), abaixo é fim de vida (SLEEP OUT!). A regra da trilha calibrar-pontas (2d520b6,
 * `GIRO_TOMBO_KO` em src/tools/calibrar/medicao.ts, 4 × GIRO_MINIMO): o fim de vida tomba a 15–16 rad/s, o tombo cedo a 29–107.
 * Copiada por enquanto (a branch dela não entrou no master); depois do merge, importar de lá. */
export const GIRO_TOMBO_KO = 4 * GIRO_MINIMO;

const COR = ['#ff6a63', '#7aa6ff'] as const;
/** s de parede: o anúncio cresce, segura e some; a faixa do resultado entra em LIBERA */
export const ANUNCIO = { entra: 0.22, segura: 1.6, some: 0.45, libera: 0.9 } as const;
/** o impulso que o golpe decisivo ganha no replay: acima do fortíssimo da reação (N·s) */
export const REALCE = LIMIARES_ARCADE.fortissimo * 1.05;

export const fimEpicoNaUrl = (busca: string): boolean => new URLSearchParams(busca).get('fimEpico') === '1';

/** O título do anúncio pelo jeito que a rodada acabou, ou null sem resultado. */
export function textoDoFim(r: Rodada): { titulo: string; cor: string } | null {
  const res = r.resultado;
  if (!res) return null;
  const cor = res.vencedor === null ? '#f2f2f2' : COR[res.vencedor];
  if (res.finalizacao === 'empate') return { titulo: 'EMPATE!', cor };
  if (res.finalizacao === 'tempo') return { titulo: 'TEMPO!', cor };
  const f = r.fatos.find((x) => x.tick === res.tick && (x.tipo === 'saiu' || x.tipo === 'parou'));
  const ko = f?.tipo === 'parou' && f.motivo === 'tombou' && Math.abs(giro(r.mundo.corpos[f.corpo]!)) > GIRO_TOMBO_KO; // o corpo parado guarda o giro do tick do fato
  return { titulo: f?.tipo === 'saiu' ? 'RING OUT!' : ko ? 'K.O.!' : 'SLEEP OUT!', cor };
}

/** O anúncio no centro da tela: armado no fim, mostrado quando o render chega no tick dele. */
export class AnuncioFim {
  private el: HTMLDivElement | null = null;
  private tick = -1;
  private texto: { titulo: string; cor: string } | null = null;
  /** s de parede desde que apareceu; < 0 = ainda não */
  private idade = -1;

  armar(tick: number, texto: { titulo: string; cor: string } | null): void { this.tick = tick; this.texto = texto; this.idade = -1; }
  limpar(): void { this.tick = -1; this.texto = null; this.idade = -1; if (this.el) this.el.style.opacity = '0'; }
  /** false enquanto o anúncio armado não apareceu ou acabou de aparecer: a faixa do resultado espera */
  get liberado(): boolean { return this.tick < 0 || this.idade >= ANUNCIO.libera; }

  passo(dtReal: number, tickRender: number): void {
    if (this.tick < 0 || !this.texto) return;
    if (this.idade < 0) { if (tickRender < this.tick) return; this.idade = 0; this.desenhar(true); return; }
    this.idade += dtReal;
    const el = this.el;
    if (!el) return;
    if (this.idade >= ANUNCIO.entra && el.dataset.fase === 'entra') { el.dataset.fase = 'segura'; el.style.transform = 'translate(-50%,-50%) scale(1)'; }
    if (this.idade >= ANUNCIO.entra + ANUNCIO.segura && el.dataset.fase === 'segura') { el.dataset.fase = 'some'; el.style.opacity = '0'; }
  }

  private desenhar(novo: boolean): void {
    if (typeof document === 'undefined' || !this.texto) return;
    if (!this.el) {
      this.el = document.createElement('div');
      this.el.style.cssText = 'position:fixed;top:42%;left:50%;z-index:12;pointer-events:none;white-space:nowrap;font:italic 900 96px system-ui,sans-serif;' +
        `letter-spacing:4px;-webkit-text-stroke:3px #0b0d12;transition:transform ${ANUNCIO.entra}s cubic-bezier(.2,1.6,.4,1),opacity ${ANUNCIO.some}s;opacity:0`;
      document.body.appendChild(this.el);
    }
    const el = this.el, t = this.texto;
    el.textContent = t.titulo;
    el.style.color = t.cor;
    el.style.textShadow = `0 0 28px ${t.cor}, 0 0 64px ${t.cor}88`;
    if (novo) { el.dataset.fase = 'entra'; el.style.transform = 'translate(-50%,-50%) scale(2.4)'; el.style.opacity = '1'; }
  }
}
