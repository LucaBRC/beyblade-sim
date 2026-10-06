// claude---(impacto-arena)
// Onda de choque no piso e poça de luz sob o choque, como no beyblade-arena (shockwave.ts, clashPool.ts). Puro: o
// estado de cada marca e as curvas; a tela (tela-impacto.ts) só copia raio e opacidade para as malhas.
//   Onda: TREM de 2 frentes (3 no fortíssimo e no fim), cada uma 55 ms depois, 16% menor e 22% mais fraca. Nasce a 22% do
//   alcance (nunca um ponto: ponto aceso é bola, não onda), cresce com saída suave 1 − (1 − t)² e a opacidade segue
//   sen(π·t): zero no nascimento, pico no meio do voo. Vida 0,42 s.
//   Poça: disco cheio que acende de uma vez (12% da vida) e apaga devagar ((1 − u)^1,7); raio 82% → 100%. Vida 0,26 s.

export const ONDA = { vida: 0.42, nasce: 0.22, intervalo: 0.055, encolhe: 0.16, enfraquece: 0.22 } as const;
export const POCA = { vida: 0.26, ataque: 0.12, raio0: 0.82 } as const;
export const CAPACIDADE = 16;

export type TipoMarca = 'onda' | 'poca';

export interface Marca {
  tipo: TipoMarca;
  x: number; y: number; z: number;
  /** raio final, m */
  alcance: number;
  /** opacidade no pico */
  pico: number;
  /** s antes de começar (o trem); idade em s depois disso */
  atraso: number; idade: number;
  viva: boolean;
}

/** Raio da frente na fração de vida t (0..1). */
export const raioOnda = (alcance: number, t: number): number => alcance * (ONDA.nasce + (1 - ONDA.nasce) * (1 - (1 - t) * (1 - t)));
/** Opacidade da frente: sen(π·t) · pico. */
export const opacidadeOnda = (pico: number, t: number): number => (t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t) * pico);
export const raioPoca = (alcance: number, t: number): number => alcance * (POCA.raio0 + (1 - POCA.raio0) * (1 - (1 - t) * (1 - t)));
export function opacidadePoca(pico: number, t: number): number {
  if (t <= 0 || t >= 1) return 0;
  return pico * (t < POCA.ataque ? t / POCA.ataque : Math.pow(1 - (t - POCA.ataque) / (1 - POCA.ataque), 1.7));
}

export class Ondas {
  readonly marcas: Marca[] = Array.from(
    { length: CAPACIDADE }, () => ({ tipo: 'onda' as TipoMarca, x: 0, y: 0, z: 0, alcance: 0, pico: 0, atraso: 0, idade: 0, viva: false })
  );
  private cursor = 0;

  private nova(tipo: TipoMarca, x: number, y: number, z: number, alcance: number, pico: number, atraso: number): void {
    const m = this.marcas[this.cursor]!;
    this.cursor = (this.cursor + 1) % CAPACIDADE;
    Object.assign(m, { tipo, x, y, z, alcance, pico, atraso, idade: 0, viva: true });
  }

  /** Trem de `frentes` ondas saindo de (x, y, z); `alcance` = raio final da 1ª, m. */
  trem(x: number, y: number, z: number, alcance: number, frentes: number, pico: number): void {
    for (let f = 0; f < frentes; f++) this.nova('onda', x, y, z, alcance * (1 - f * ONDA.encolhe), pico * (1 - f * ONDA.enfraquece), f * ONDA.intervalo);
  }

  poca(x: number, y: number, z: number, alcance: number, pico: number): void { this.nova('poca', x, y, z, alcance, pico, 0); }

  /** `dt` s do render (a câmera lenta do fim também deixa as ondas lentas). */
  passo(dt: number): void {
    for (const m of this.marcas) {
      if (!m.viva) continue;
      if (m.atraso > 0) { m.atraso -= dt; if (m.atraso >= 0) continue; m.idade = -m.atraso; m.atraso = 0; }
      else m.idade += dt;
      if (m.idade >= vidaDe(m)) m.viva = false;
    }
  }

  /** Fração de vida (0..1) da marca, ou −1 se ainda espera (atraso) ou está morta. */
  fracao(m: Marca): number { return !m.viva || m.atraso > 0 ? -1 : m.idade / vidaDe(m); }

  raio(m: Marca): number { const t = this.fracao(m); return t < 0 ? 0 : m.tipo === 'onda' ? raioOnda(m.alcance, t) : raioPoca(m.alcance, t); }
  opacidade(m: Marca): number { const t = this.fracao(m); return t < 0 ? 0 : m.tipo === 'onda' ? opacidadeOnda(m.pico, t) : opacidadePoca(m.pico, t); }

  limpar(): void { for (const m of this.marcas) m.viva = false; }
}

const vidaDe = (m: Marca): number => (m.tipo === 'onda' ? ONDA.vida : POCA.vida);
