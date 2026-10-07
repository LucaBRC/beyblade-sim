// claude---(fim-epico)
// O fim de rodada encenado (LIGADO por padrão desde 06-10-2026, decisão 10 do dono sobre o diagnóstico; ?fimEpico=0 desliga; ?epico=1 liga também as
// partículas; só o desenho): segura a faixa do resultado e o HUD até o render mostrar o fim (e um respiro depois). Sem texto na tela: o anúncio grande
// ("K.O.!", "SLEEP OUT!") saiu a pedido do dono (05-10-2026).
// claude---(ux-efeitos) o replay do golpe decisivo e a câmera lenta do KO saíram a pedido do dono (07-10-2026; o ?golpeFinal=1 da URL foi junto): o fim passa
// em velocidade normal e o render chega no fim logo depois do sim, então o respiro é o que sobra da espera.

/** s de parede depois que o render chega no fim até a faixa do resultado entrar */
export const RESPIRO = 0.9;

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
