// claude---(comparacao-3d)
// A vista de lado de cada bey na comparação do Tab (toggle `arcade.selecao.comparacao3d`, desligado por padrão): o glb real, de lado, o corpo inteiro
// (face, clear wheel, metal wheel, track e ponta), girando devagar em torno do eixo vertical. É o Giro3D da seleção com outras opções (c/giro-3d.ts):
// um renderer, uma cena por lado, canvas 2D por cima do retrato de hoje. O retrato só some quando o modelo chega; bey sem glb fica com a imagem.
// A GPU é solta ao fechar o Tab (`fechar`); a comparação reescreve o HTML a cada mudança, então os canvases voltam para o lugar a cada `aoDesenhar`.
import { GIRO_DE_LADO, Giro3D } from './c/giro-3d.ts';
import { classe } from './dom.ts';

export class Vista3dDaComparacao {
  private giro: Giro3D | null = null;
  private raiz: HTMLElement | null = null;
  private ids: readonly [string, string] = ['', ''];
  /** o glb de `id` chegou (true) ou não existe (false), por lado; vale só enquanto `id` for o bey do lado */
  private modelo: [{ id: string; ok: boolean } | null, { id: string; ok: boolean } | null] = [null, null];

  /** `ligada`: lido a cada desenho, então o toggle da J vale no próximo Tab (ou no próximo bey) sem refazer a tela */
  private readonly ligada: () => boolean;
  constructor(ligada: () => boolean) { this.ligada = ligada; }

  get ativa(): boolean { return this.ligada(); }

  /** Chamada logo depois de cada reescrita do HTML da comparação: devolve os canvases aos retratos e (re)liga a cena. */
  aoDesenhar(raiz: HTMLElement, ids: readonly [string, string]): void {
    if (!this.ligada()) { this.fechar(); return; }
    this.raiz = raiz; this.ids = ids;
    classe(raiz, 'c3d', true);
    if (!this.giro) {
      this.giro = new Giro3D(GIRO_DE_LADO);
      this.giro.aoPronto = (lado, id, ok) => { this.modelo[lado] = { id, ok }; this.aplicar(lado); };
    }
    ([0, 1] as const).forEach((lado) => {
      raiz.querySelector(`.f${lado + 1}`)?.append(this.giro!.canvases[lado]);
      this.aplicar(lado);
      this.giro!.mostrar(lado, ids[lado]);
    });
    this.giro.iniciar();
  }

  /** O Tab fechou (ou o toggle desligou): solta o contexto WebGL e volta a imagem de sempre. */
  fechar(): void {
    this.giro?.liberar();
    this.giro = null;
    this.modelo = [null, null];
    if (this.raiz) classe(this.raiz, 'c3d', false);
  }

  /** A imagem de hoje só some quando o modelo deste lado chegou. */
  private aplicar(lado: 0 | 1): void {
    const m = this.modelo[lado];
    this.raiz?.querySelector(`.f${lado + 1}`)?.classList.toggle('tem3d', m !== null && m.ok && m.id === this.ids[lado]);
  }
}
