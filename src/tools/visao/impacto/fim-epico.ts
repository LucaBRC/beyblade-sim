// claude---(fim-epico)
// O fim de rodada encenado (LIGADO por padrão desde 06-10-2026, decisão 10 do dono sobre o diagnóstico; ?fimEpico=0 desliga; ?epico=1 liga também as
// partículas; só o desenho). Com ela, o look de impacto:
//  1. volta ao golpe que decidiu e o repassa na câmera lenta do fim (o mesmo do ?golpeFinal=1, golpe-final.ts);
//  2. dá a esse golpe a reação do nível fortíssimo, mesmo quando foi um toque: o que conta é a consequência (na tela de hoje
//     o tombo final vem quase sempre de um toque fraco num bey a ~5% do giro: docs/agentes/diagnostico-batalhas.md);
//  3. segura a faixa do resultado e o HUD até o render mostrar o fim (e um respiro depois), para não contar quem venceu
//     antes do replay. Sem texto na tela: o anúncio grande ("K.O.!", "SLEEP OUT!") saiu a pedido do dono (05-10-2026).
import { LIMIARES_ARCADE } from './reacao.ts';

/** s de parede depois que o render chega no fim até a faixa do resultado entrar */
export const RESPIRO = 0.9;
/** o impulso que o golpe decisivo ganha no replay: acima do fortíssimo da reação (N·s) */
export const REALCE = LIMIARES_ARCADE.fortissimo * 1.05;

/** claude---(decisoes-dono) ligado por padrão; ?fimEpico=0 desliga; ?epico=1 liga tudo (o fim e as partículas, vfx/direcoes/epico.ts) */
export const fimEpicoNaUrl = (busca: string): boolean => { const q = new URLSearchParams(busca); return q.get('epico') === '1' || q.get('fimEpico') !== '0'; };

/** Armada no fim; libera a faixa do resultado RESPIRO s depois que o render chega no tick do fim. */
export class EsperaFim {
  private tick = -1;
  /** s de parede desde que o render chegou; < 0 = ainda não */
  private idade = -1;

  armar(tick: number): void { this.tick = tick; this.idade = -1; }
  limpar(): void { this.tick = -1; this.idade = -1; }
  /** false enquanto o fim armado não passou na tela (e o respiro depois): a faixa do resultado espera */
  get liberado(): boolean { return this.tick < 0 || this.idade >= RESPIRO; }

  passo(dtReal: number, tickRender: number): void {
    if (this.tick < 0) return;
    if (this.idade < 0) { if (tickRender >= this.tick) this.idade = 0; return; }
    this.idade += dtReal;
  }
}
