// claude---(content-autoria)
// A "linguagem" dos arquivos de dados: valores com fonte e construtores tipados.
// Folha do módulo: só importa tipos.
import type { Bey, ClearWheel, Estadio, Face, Fisica, MetalWheel, Regras, Tip, Track } from './tipos.ts';
import type { EstadioLab } from './tipos-lab.ts'; // claude---(arena-lab)

export const TIPOS_FONTE = [
  'beywiki', 'fandom', 'worldbeyblade', 'dump-3ds', 'stl', 'literatura', 'wbo', 'medicao', 'estimativa',
  // claude---(arcade) escolha de jogo, fora da faixa real (decisão dele em 02-10-2026: arcade com física boa)
  'design',
] as const;
export type TipoFonte = (typeof TIPOS_FONTE)[number];

export interface Fonte { readonly tipo: TipoFonte; readonly ref: string; readonly nota?: string }
/** Valor único, em SI. */
export interface Medida { readonly si: number; readonly fonte: Fonte }
/** Intervalo plausível, em SI. Todo valor estimado precisa ser faixa. */
export interface Faixa { readonly min: number; readonly max: number; readonly fonte: Fonte }
export type Valor = Medida | Faixa;

export const fonte = (tipo: TipoFonte, ref: string, nota?: string): Fonte =>
  nota === undefined ? { tipo, ref } : { tipo, ref, nota };

const RAD_POR_GRAU = Math.PI / 180;
const RAD_S_POR_RPM = (2 * Math.PI) / 60;

export const g = (gramas: number, f: Fonte): Medida => ({ si: gramas / 1000, fonte: f });
export const mm = (milimetros: number, f: Fonte): Medida => ({ si: milimetros / 1000, fonte: f });
export const num = (x: number, f: Fonte): Medida => ({ si: x, fonte: f });
export const graus = (x: number, f: Fonte): Medida => ({ si: x * RAD_POR_GRAU, fonte: f }); // claude---(integra-stl)

export const faixa = (min: number, max: number, f: Fonte): Faixa => ({ min, max, fonte: f });
export const faixaMm = (min: number, max: number, f: Fonte): Faixa =>
  faixa(min / 1000, max / 1000, f);
export const faixaGraus = (min: number, max: number, f: Fonte): Faixa =>
  faixa(min * RAD_POR_GRAU, max * RAD_POR_GRAU, f);
export const faixaRpm = (min: number, max: number, f: Fonte): Faixa =>
  faixa(min * RAD_S_POR_RPM, max * RAD_S_POR_RPM, f);

// Identidade tipada: só dá autocomplete e erro de tipo ao autor.
export const tip = (x: Tip): Tip => x;
export const track = (x: Track): Track => x;
export const metalWheel = (x: MetalWheel): MetalWheel => x;
export const clearWheel = (x: ClearWheel): ClearWheel => x;
export const face = (x: Face): Face => x;
export const bey = (x: Bey): Bey => x;
export const estadio = (x: Estadio): Estadio => x;
export const fisica = (x: Fisica): Fisica => x;
export const regras = (x: Regras): Regras => x; // claude---(content-1b)
export const estadioLab = (x: EstadioLab): EstadioLab => x; // claude---(arena-lab)
