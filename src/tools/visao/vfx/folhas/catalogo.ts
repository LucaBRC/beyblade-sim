// claude---(vfx-bonitos)
// As folhas de animação quadro a quadro (CC0, Sinestesia/OpenGameArt) instaladas em public/vfx/<pacote>/folha.png.
// Cada folha é uma grade n×n lida da esquerda para a direita, de cima para baixo; `primeiro` e `quadros` cortam os
// quadros vazios do começo e do fim. `alvo` é a fração do quadro que o desenho ocupa (o tamanho pedido vale para ela).
// Puro: sem three. A licença de cada pacote está em public/vfx/<pacote>/LICENCA.txt.

export interface Folha {
  readonly pacote: string;
  readonly grade: number;
  readonly primeiro: number;
  readonly quadros: number;
  /** direção do golpe no desenho (x para a direita, y para cima); [0, 0] = radial, gira à vontade */
  readonly golpe: readonly [number, number];
  readonly alvo: number;
}

export const FOLHAS = {
  /** golpe com anel e rajada dourada para baixo-esquerda */
  golpe: { pacote: 'hit-animation', grade: 4, primeiro: 2, quadros: 14, golpe: [-0.7071, -0.7071], alvo: 0.55 },
  /** estrela de impacto radial com riscos escuros */
  estrela: { pacote: 'hit-animation-2', grade: 4, primeiro: 1, quadros: 12, golpe: [0, 0], alvo: 0.6 },
  /** explosão com fumaça, 64 quadros */
  explosao: { pacote: 'explosion-animations-2', grade: 8, primeiro: 0, quadros: 64, golpe: [0, 0], alvo: 0.5 },
} as const satisfies Record<string, Folha>;

export type NomeFolha = keyof typeof FOLHAS;
export const NOMES_FOLHA = Object.keys(FOLHAS) as NomeFolha[];

/** caminho relativo a public/ (o mesmo que o teste confere no disco) */
export const arquivoFolha = (f: Folha): string => `vfx/${f.pacote}/folha.png`;

export function caminhoFolha(f: Folha): string {
  const base = typeof import.meta !== 'undefined' ? (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL : undefined;
  const prefixo = base ? (base.endsWith('/') ? base : `${base}/`) : '/';
  return `${prefixo}${arquivoFolha(f)}`;
}

/** Quadro da grade (0..grade²−1) na fração de vida t (0..1). */
export function quadroDe(f: Folha, t: number): number {
  const k = Math.min(f.quadros - 1, Math.max(0, Math.floor(t * f.quadros)));
  return f.primeiro + k;
}

/** As siglas das direções que desenham folhas (a tela liga a camada só com uma delas ativa). */
export const SIGLAS_FOLHAS: ReadonlySet<string> = new Set(['GM', 'EN']);
