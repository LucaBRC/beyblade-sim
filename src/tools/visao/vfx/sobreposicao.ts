// claude---(vfx)
// Sobreposição de tela em HTML/CSS, fora do WebGL: o clarão (look 1 a 3) e o toque de anime do look 3, que é
// linhas de impacto saindo do ponto do choque e um quadro de impacto em branco e preto. Só a opacidade muda por quadro.

const RAIOS = 'repeating-conic-gradient(from 0deg at var(--x) var(--y), #fff 0deg 0.5deg, transparent 0.5deg 5deg)';
const MASCARA = 'radial-gradient(circle at var(--x) var(--y), transparent 12%, #000 58%)';
const COBRE = 'position:fixed;inset:0;pointer-events:none;opacity:0;';

function camada(css: string): HTMLDivElement {
  const e = document.createElement('div');
  e.style.cssText = COBRE + css;
  document.body.appendChild(e);
  return e;
}

export class Sobreposicao {
  private readonly clarao = camada(
    'background:radial-gradient(circle at var(--x) var(--y), rgba(255,255,255,0.8) 0%, rgba(255,236,190,0.35) 25%, transparent 65%);mix-blend-mode:screen;'
  );
  private readonly linhas = camada(`background:${RAIOS};-webkit-mask-image:${MASCARA};mask-image:${MASCARA};`);
  private readonly quadro = camada(
    'border:16px solid #fff;box-shadow:inset 0 0 0 5px #000,0 0 0 5px #000;box-sizing:border-box;transform:skew(-1.5deg) scale(0.985);'
  );
  private forcaClarao = 0;
  private forcaAnime = 0;

  /** `clarao` 0..1 e `anime` 0 ou 1; (x, y) em pixels da tela, o ponto do impacto. */
  disparar(clarao: number, anime: number, x: number, y: number): void {
    for (const e of [this.clarao, this.linhas]) { e.style.setProperty('--x', `${x}px`); e.style.setProperty('--y', `${y}px`); }
    this.forcaClarao = Math.max(this.forcaClarao, clarao);
    this.forcaAnime = Math.max(this.forcaAnime, anime);
  }

  passo(dtReal: number): void {
    this.forcaClarao *= Math.exp(-7 * dtReal);
    this.forcaAnime = Math.max(0, this.forcaAnime - dtReal / 0.45);
    this.clarao.style.opacity = this.forcaClarao < 0.01 ? '0' : String(Math.min(1, this.forcaClarao));
    this.linhas.style.opacity = String(this.forcaAnime * 0.9);
    this.quadro.style.opacity = String(this.forcaAnime * this.forcaAnime);
  }

  limpar(): void { this.forcaClarao = this.forcaAnime = 0; this.passo(0); }
}
