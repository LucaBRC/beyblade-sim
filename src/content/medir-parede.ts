// claude---(estadio-real)
// Mede a parede do estádio no próprio mapa de altura: nada de raio fixo, tudo acompanha a escala da grade.
import type { EstadioCompilado } from './compilar-estadio.ts';
import { senCos } from '../core/trig/index.ts'; // claude---(troca-trig) trig própria

/** Passo radial da varredura, em frações do passo da grade (sub-célula, para achar a borda com folga). */
const PASSO_RADIAL = 0.25;
/** Amostras por volta: 0,5° cada. */
const AMOSTRAS_VOLTA = 720;
/** Saída = onde a altura do anel fica abaixo desta fração da altura da parede (o máximo do anel). */
export const FRACAO_DA_PAREDE = 0.5;
/**
 * Borda da parede = onde a altura máxima (sobre todos os ângulos) passa desta fração do pico. Mais alta que a
 * da saída de propósito: o patamar fora da parede do BB-10 fica a 48% do topo, e a 50% a borda sairia ~2,7 mm
 * para fora (o desfoque de 1,5 mm leva a rampa da borda até lá); a 75% fica na metade do degrau.
 */
const FRACAO_DA_BORDA = 0.75;

export interface Parede {
  /** raio onde a parede começa (face de dentro), m */
  readonly interno: number;
  /** raio onde a parede acaba (face de fora), m */
  readonly externo: number;
  /** meio da parede: o anel onde se medem as saídas, m */
  readonly anel: number;
}

/** Altura bilinear em (x, z), na unidade da grade. Fora da grade lança erro. */
export function alturaNaGrade(g: EstadioCompilado, x: number, z: number): number {
  const { n, passo, origem, alturas } = g;
  const u = (x - origem) / passo, w = (z - origem) / passo;
  if (!(u >= 0 && w >= 0 && u <= n - 1 && w <= n - 1)) {
    throw new Error(`o anel de medição (x = ${x.toFixed(4)}, z = ${z.toFixed(4)}) sai da grade`);
  }
  const ix = Math.min(n - 2, Math.floor(u)), iz = Math.min(n - 2, Math.floor(w));
  const fx = u - ix, fz = w - iz;
  const a = (i: number, j: number) => alturas[(iz + j) * n + ix + i] as number;
  return (a(0, 0) * (1 - fx) + a(1, 0) * fx) * (1 - fz) + (a(0, 1) * (1 - fx) + a(1, 1) * fx) * fz;
}

/**
 * Perfil radial do máximo da altura sobre os ângulos; a parede é a faixa de raios, em volta do pico,
 * onde esse máximo fica acima de 75% do pico. Só varre os raios cujo círculo cabe inteiro na grade;
 * se a faixa encosta nesse limite (parede cortada) ou não há relevo, lança erro.
 */
export function medirParede(g: EstadioCompilado): Parede {
  const { n, passo, origem } = g;
  const rLimite = Math.min(-origem, origem + (n - 1) * passo) - 1e-9;
  const dr = passo * PASSO_RADIAL;
  const passos = Math.floor(rLimite / dr);
  const perfil = new Float64Array(passos + 1);
  const dAng = (2 * Math.PI) / AMOSTRAS_VOLTA;
  for (let j = 0; j <= passos; j++) {
    let m = 0;
    for (let k = 0; k < AMOSTRAS_VOLTA; k++) {
      const sc = senCos(k * dAng); // claude---(troca-trig)
      m = Math.max(m, alturaNaGrade(g, j * dr * sc.cos, j * dr * sc.sen));
    }
    perfil[j] = m;
  }
  let pico = 0;
  perfil.forEach((v, j) => { if (v > perfil[pico]!) pico = j; });
  const limite = (perfil[pico] as number) * FRACAO_DA_BORDA;
  let a = pico, b = pico;
  while (a > 0 && perfil[a - 1]! >= limite) a--;
  while (b < passos && perfil[b + 1]! >= limite) b++;
  if (!(limite > 0) || a === 0 || b === passos) {
    throw new Error(`o anel de medição não achou a parede dentro da grade (raio livre ${(rLimite * 1000).toFixed(0)} mm)`);
  }
  // cruzamento do limite entre a amostra de fora e a de dentro, por interpolação linear
  const cruza = (fora: number, dentro: number): number => {
    const t = (limite - perfil[fora]!) / (perfil[dentro]! - perfil[fora]!);
    return (fora + t * (dentro - fora)) * dr;
  };
  const interno = cruza(a - 1, a), externo = cruza(b + 1, b);
  return { interno, externo, anel: (interno + externo) / 2 };
}
