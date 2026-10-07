// claude---(ux-efeitos)
// O aviso curto no canto da batalha: o nome e a descrição do efeito que o V acabou de pôr, e o estado da câmera orbital na tecla O. Guarda o texto por
// DURACAO_AVISO s (o relógio vem de quem chama, para o teste não esperar) e a caixa é um <div> próprio, criado na primeira vez que há o que dizer: o
// hud.ts não muda. Só desenho.

/** s que o aviso fica na tela depois da última vez que foi pedido */
export const DURACAO_AVISO = 3.5;

export interface TextoAviso { readonly titulo: string; readonly linha: string }

export class AvisoCanto {
  private texto: TextoAviso | null = null;
  private ate = 0;
  private caixa: HTMLDivElement | null = null;
  private tituloEl: HTMLDivElement | null = null;
  private linhaEl: HTMLDivElement | null = null;
  private escrito: TextoAviso | null = null;

  mostrar(t: TextoAviso, agora: number): void { this.texto = t; this.ate = agora + DURACAO_AVISO; }

  /** o texto que está na tela em `agora` (s), ou null depois do tempo */
  atual(agora: number): TextoAviso | null { return this.texto !== null && agora < this.ate ? this.texto : null; }

  /** A cada quadro: cria a caixa na 1ª vez que há o que dizer, escreve o texto só quando ele muda e esconde quando o tempo passa. */
  desenhar(agora: number): void {
    const t = this.atual(agora);
    if (!this.caixa) {
      if (!t) return;
      this.criar();
    }
    this.caixa!.style.opacity = t ? '1' : '0';
    if (t && t !== this.escrito) {
      this.tituloEl!.textContent = t.titulo;
      this.linhaEl!.textContent = t.linha;
      this.escrito = t;
    }
  }

  private criar(): void {
    const caixa = document.createElement('div'), titulo = document.createElement('div'), linha = document.createElement('div');
    caixa.style.cssText = 'position:fixed;left:18px;bottom:64px;z-index:11;pointer-events:none;font:13px system-ui,sans-serif;color:#ddd;' +
      'box-sizing:border-box;max-width:min(380px,max(150px,calc(50vw - 262px)));' + // para antes da faixa do resultado (uns 464 px, no meio)
      'background:rgba(10,12,16,0.62);padding:9px 14px;border-radius:8px;border-left:3px solid #ffd35a;transition:opacity .3s;opacity:0';
    titulo.style.cssText = 'font-size:15px;font-weight:700;color:#fff;margin-bottom:2px';
    caixa.append(titulo, linha);
    document.body.appendChild(caixa);
    this.caixa = caixa; this.tituloEl = titulo; this.linhaEl = linha;
  }
}
