// claude---(vfx)
// Os 3 looks da batalha, trocáveis pela tecla V (o dono escolhe; regra: mockup antes de visual).
//   1 realista contido (a-produto-realista.jpg) · 2 transmissão (c-transmissao-hibrida.jpg) · 3 transmissão + anime.
// E os presets de qualidade (tecla Q): tetos de partículas e bloom ligado ou não.

export interface Bloom { readonly forca: number; readonly raio: number; readonly limiar: number }

export interface Look {
  readonly nome: string;
  // claude---(ux-efeitos) como o dono vê o efeito (J e aviso do V): o título e uma linha do que se vê
  readonly titulo: string;
  readonly descricao: string;
  /** multiplicadores sobre a tabela do nível */
  readonly faiscas: number; readonly velocidade: number; readonly anel: number; readonly flash: number; readonly fumaca: number;
  readonly tremor: number; readonly clarao: number;
  /** cor da faísca acima de 1 = HDR (alimenta o bloom) */
  readonly brilho: number;
  /** 0 a 1: quanto as faíscas e anéis tomam a cor dos beys */
  readonly tinta: number;
  readonly bloom: Bloom | null;
  readonly fundo: number; readonly hemi: number; readonly sol: number;
  /** luz de palco (uma por bey) e luz do impacto, 0 = sem */
  readonly luzes: number;
  /** faíscas de rastro de giro por segundo no giro máximo, por bey */
  readonly rastroGiro: number;
  /** linhas de impacto e quadro no fortíssimo */
  readonly anime: boolean;
  // claude---(vfx-gemini)
  /** intensidade da aura de giro; claude---(sem-aura) 0 nos 3 looks: o dono achou feio o brilho constante (03-10-2026) */
  readonly aura: number;
}

export const LOOKS: readonly Look[] = [
  { nome: '1 realista contido',
    titulo: 'Realista contido', // claude---(ux-efeitos)
    descricao: 'Poucas faíscas e anel fraco, tremor leve; fundo escuro e sem brilho extra (sem bloom).',
    faiscas: 0.6, velocidade: 0.85, anel: 0.5, flash: 0.6, fumaca: 1, tremor: 0.5, clarao: 0.15,
    brilho: 1, tinta: 0, bloom: null, fundo: 0x15171c, hemi: 1.2, sol: 1.5, luzes: 0, rastroGiro: 0, anime: false, aura: 0 },
  { nome: '2 transmissão',
    titulo: 'Transmissão', // claude---(ux-efeitos)
    descricao: 'Faíscas vivas e brilhantes com bloom, anel de choque grande, luz de palco e rastro de faíscas no giro.',
    faiscas: 1, velocidade: 1.1, anel: 1.3, flash: 1.2, fumaca: 0.6, tremor: 1, clarao: 0.35,
    brilho: 3, tinta: 0.55, bloom: { forca: 0.65, raio: 0.5, limiar: 0.85 }, fundo: 0x06070e, hemi: 0.55, sol: 1.1, luzes: 1, rastroGiro: 260, anime: false,
    aura: 0 },
  { nome: '3 transmissão + anime',
    titulo: 'Transmissão + anime', // claude---(ux-efeitos)
    descricao: 'A transmissão com linhas de impacto e um quadro parado nos choques fortíssimos.',
    faiscas: 1.15, velocidade: 1.15, anel: 1.5, flash: 1.3, fumaca: 0.6, tremor: 1.2, clarao: 0.5,
    brilho: 3.2, tinta: 0.6, bloom: { forca: 0.8, raio: 0.55, limiar: 0.8 }, fundo: 0x05060c, hemi: 0.5, sol: 1.1, luzes: 1.2, rastroGiro: 300, anime: true,
    aura: 0 },
];

export interface Qualidade {
  readonly nome: string;
  /** tetos dos pools */
  readonly faiscas: number; readonly fumacas: number; readonly aneis: number; readonly brilhos: number;
  /** multiplicador de tudo que é emitido */
  readonly emissao: number;
  readonly bloom: boolean;
}

export const QUALIDADES: readonly Qualidade[] = [
  { nome: 'alto', faiscas: 6000, fumacas: 800, aneis: 96, brilhos: 96, emissao: 1, bloom: true },
  { nome: 'médio', faiscas: 2500, fumacas: 400, aneis: 48, brilhos: 48, emissao: 0.6, bloom: true },
  { nome: 'baixo', faiscas: 800, fumacas: 150, aneis: 24, brilhos: 24, emissao: 0.3, bloom: false },
];

/** Cor 0xRRGGBB em [r, g, b] de 0 a 1. */
export const rgb = (h: number): readonly [number, number, number] => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
