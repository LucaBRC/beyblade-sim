// claude---(vfx-bonitos)
// O pulso de tela dos looks com folhas: a onda de choque (distorção que abre a partir do ponto do golpe, com aberração
// cromática) e o bloom que acende só no choque. As direções disparam (puro, sem three); o pós-processamento
// (posprocesso.ts) lê a cada quadro, no tempo real da tela (o hitstop não segura a onda).

/** duração da onda, s; o raio final na tela (fração da altura) cresce com a força */
export const VIDA_ONDA = 0.42;
export const RAIO_ONDA = [0.16, 0.42] as const;
/** meia-vida do bloom do choque, s */
export const QUEDA_BRILHO = 0.09;

export class PulsoTela {
  /** ponto do mundo da onda viva */
  x = 0; y = 0; z = 0;
  /** 0..1; zero = sem onda */
  forca = 0;
  idade = 0;
  /** bloom extra, somado à força do bloom do look; cai pela meia-vida */
  brilho = 0;

  /** Uma onda nova só toma o lugar da viva se for mais forte que o que resta dela. */
  onda(x: number, y: number, z: number, forca: number): void {
    const f = Math.min(1, Math.max(0, forca));
    if (f <= 0 || f < this.restante()) return;
    this.x = x; this.y = y; this.z = z; this.forca = f; this.idade = 0;
  }

  acender(b: number): void { this.brilho = Math.max(this.brilho, b); }

  /** força que ainda resta da onda viva (cai linear com a idade) */
  restante(): number { return this.forca > 0 ? this.forca * Math.max(0, 1 - this.idade / VIDA_ONDA) : 0; }

  /** fração da vida da onda (0..1), ou 1 sem onda */
  fase(): number { return this.forca > 0 ? Math.min(1, this.idade / VIDA_ONDA) : 1; }

  raio(): number { return RAIO_ONDA[0] + (RAIO_ONDA[1] - RAIO_ONDA[0]) * this.forca; }

  passo(dt: number): void {
    if (this.forca > 0) { this.idade += dt; if (this.idade >= VIDA_ONDA) { this.forca = 0; this.idade = 0; } }
    this.brilho *= Math.pow(0.5, dt / QUEDA_BRILHO);
    if (this.brilho < 1e-3) this.brilho = 0;
  }

  limpar(): void { this.forca = 0; this.idade = 0; this.brilho = 0; }
}

export const pulsoTela = new PulsoTela();
