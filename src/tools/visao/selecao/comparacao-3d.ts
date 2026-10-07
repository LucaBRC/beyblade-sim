// claude---(comparacao-3d)
// A vista de lado de cada bey na comparação do Tab (toggle `arcade.selecao.comparacao3d`, desligado por padrão): o glb real, de lado, o corpo inteiro
// (face, clear wheel, metal wheel, track e ponta), girando devagar em torno do eixo vertical. Quem desenha é o Giro3D da seleção (c/giro-3d.ts), no
// renderer e com o `Modelos` dos painéis do topo: nenhum contexto WebGL novo e nenhum glb parseado de novo a cada Tab. Aqui fica só o ciclo da vista:
//  - cada abertura do Tab é uma GERAÇÃO; resposta de geração velha (um glb que chegou depois do Tab fechar ou reabrir) é ignorada;
//  - a comparação reescreve o HTML a cada mudança, então os canvases voltam aos retratos a cada `aoDesenhar`;
//  - o retrato só some (`.tem3d`) quando o modelo do bey do lado chegou: sem glb, ou enquanto carrega, fica a imagem de hoje.
import { classe } from './dom.ts';
import type { FonteDeLado } from './c/giro-vista.ts';

export class Vista3dDaComparacao {
  private readonly ligada: () => boolean;
  private readonly fonte: FonteDeLado;
  private aberta = false;
  private geracao = 0;
  private raiz: HTMLElement | null = null;
  private ids: readonly [string, string] = ['', ''];
  /** o glb de `id` chegou (true) ou não existe (false), por lado; vale só enquanto `id` for o bey do lado */
  private modelo: [{ id: string; ok: boolean } | null, { id: string; ok: boolean } | null] = [null, null];

  /** `ligada`: lido a cada desenho, então o toggle da J vale no próximo Tab (ou no próximo bey) sem refazer a tela */
  constructor(ligada: () => boolean, fonte: FonteDeLado) {
    this.ligada = ligada; this.fonte = fonte;
    fonte.escutar((lado, id, ok, token) => this.aoPronto(lado, id, ok, token));
  }

  get ativa(): boolean { return this.ligada(); }

  /** Chamada logo depois de cada reescrita do HTML da comparação: devolve os canvases aos retratos e pede o bey de cada lado. */
  aoDesenhar(raiz: HTMLElement, ids: readonly [string, string]): void {
    if (!this.ligada()) { this.fechar(); return; }
    if (!this.aberta) { // a primeira vista desta abertura do Tab: geração nova, nada herdado da anterior
      this.aberta = true; this.geracao++;
      this.modelo = [null, null];
      this.fonte.ativar(true);
    }
    this.raiz = raiz; this.ids = ids;
    classe(raiz, 'c3d', true);
    ([0, 1] as const).forEach((lado) => {
      raiz.querySelector(`.f${lado + 1}`)?.append(this.fonte.canvases[lado]);
      this.aplicar(lado);
      this.fonte.mostrar(lado, ids[lado], this.geracao);
    });
  }

  /** O Tab fechou (ou o toggle desligou): para de desenhar e esquece os beys; o que ainda vier da geração velha é ignorado. Devolve se estava aberta. */
  fechar(): boolean {
    if (this.raiz) classe(this.raiz, 'c3d', false);
    for (const lado of [0, 1] as const) this.raiz?.querySelector(`.f${lado + 1}`)?.classList.remove('tem3d');
    if (!this.aberta) return false;
    this.aberta = false; this.geracao++;
    this.modelo = [null, null];
    this.fonte.ativar(false);
    return true;
  }

  private aoPronto(lado: 0 | 1, id: string, ok: boolean, token: number): void {
    if (!this.aberta || token !== this.geracao) return; // de uma abertura que já acabou
    this.modelo[lado] = { id, ok };
    this.aplicar(lado);
  }

  /** A imagem de hoje só some quando o modelo deste lado chegou. */
  private aplicar(lado: 0 | 1): void {
    const m = this.modelo[lado];
    this.raiz?.querySelector(`.f${lado + 1}`)?.classList.toggle('tem3d', m !== null && m.ok && m.id === this.ids[lado]);
  }
}
