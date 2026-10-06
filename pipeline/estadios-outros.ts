// claude---(leva-estadios-outros)
// Mapas de altura dos estádios que não são do dump do 3DS nem modelados no acervo: o DS (rip do Metal Fusion), os STL do Thingiverse e o Tinkercad do dono.
// A lista (fonte, unidade, eixo da tigela) está em estadios-outros-lista.ts; aqui fica a conversão. Mesmo caminho do dump (estadios-dump.ts): rasteriza o
// maior y numa grade de 1 mm e desfoca σ 1,5 mm, e o mapa sai em mm REAIS. O fator de unidade mora aqui, nunca no `escala` do dado (que fica 1,0, como
// na leva 4): o `escala` multiplica também a margem de fora e a crista, e uma unidade de 0,13 ou de 128 mm estouraria as duas.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from './fontes.ts';
import { lerObj, lerStl, limites, transformar } from './malha.ts';
import type { Malha } from './malha.ts';
import { codificarUint16, desfocar, rasterizarAlturas } from './estadio.ts';
import type { AlturasGeradas } from '../src/content/formatos-gerados.ts';

const SIGMA_MM = 1.5;
const UNIDADE_MM = 0.01;

export interface FonteOutros {
  /** caminho a partir do acervo */
  readonly arquivo: string;
  readonly formato: 'obj' | 'stl';
  /** OBJ: separa as malhas por `o` (padrão) ou por `g` (Tinkercad: um grupo por cor, todos no mesmo `o`) */
  readonly separarPor?: 'o' | 'g';
  /** nomes de malha (o `o` ou `g` inteiro) que NÃO entram no relevo */
  readonly fora?: readonly string[];
  /** eixo vertical do arquivo; 'z' (STL, Tinkercad) gira para y-para-cima por (x, y, z) → (x, z, −y), sem espelhar */
  readonly altura: 'y' | 'z';
  /** eixo da tigela no plano do arquivo (x, e y se a altura for z, senão z), nas unidades do arquivo */
  readonly centro: readonly [number, number];
  /** mm reais por unidade do arquivo, vezes o fator de projeto (cada conta está na lista) */
  readonly mmPorUnidade: number;
}

export interface EstadioOutros {
  readonly id: string;
  readonly fonte: FonteOutros;
  /** a grade vai de −raio a +raio mm, passo 1 mm */
  readonly raio: number;
}

/** Malhas escolhidas da fonte, já em mm reais: eixo da tigela na origem (x, z) e o ponto mais baixo em y = 0. */
export function triangulosDaFonte(f: FonteOutros): { nomes: string[]; triangulos: Float64Array[] } {
  const arq = join(ACERVO, f.arquivo);
  let malhas: Malha[];
  if (f.formato === 'stl') malhas = [lerStl(readFileSync(arq))];
  else {
    const texto = readFileSync(arq, 'utf8');
    malhas = lerObj(f.separarPor === 'g' ? texto.replace(/^o .*$/gm, '') : texto);
  }
  const fora = f.fora ?? [];
  for (const nome of fora) if (!malhas.some((m) => m.nome === nome)) throw new Error(`${f.arquivo}: a malha "${nome}" a excluir não existe`);
  malhas = malhas.filter((m) => !fora.includes(m.nome));
  if (malhas.length === 0) throw new Error(`${f.arquivo}: nenhuma malha`);
  const [cx, cy] = f.centro;
  const gira = f.altura === 'z';
  // 1) para y-para-cima, com o eixo da tigela na origem
  const em = malhas.map((m) => transformar(m, (x, y, z) => (gira ? [x - cx, z, -(y - cy)] : [x - cx, y, z - cy])));
  // 2) o fundo do modelo vira y = 0 (o mapa é uint16: nada de altura negativa) e tudo vai para mm
  const base = Math.min(...em.map((m) => limites(m.triangulos).min[1]));
  const k = f.mmPorUnidade;
  const mm = em.map((m) => transformar(m, (x, y, z) => [x * k, (y - base) * k, z * k]));
  return { nomes: mm.map((m) => m.nome), triangulos: mm.map((m) => m.triangulos) };
}

export function gerarAlturasOutros(e: EstadioOutros): { dados: AlturasGeradas; bruta: Float64Array; alturas: Float64Array } {
  const grade = { n: 2 * e.raio + 1, passo: 1, origem: -e.raio };
  const parte = triangulosDaFonte(e.fonte);
  const bruta = rasterizarAlturas(parte.triangulos, grade);
  const alturas = desfocar(bruta, grade.n, SIGMA_MM / grade.passo);
  const dados: AlturasGeradas = {
    id: e.id,
    origem: `${e.fonte.arquivo} × ${e.fonte.mmPorUnidade} mm/unidade`,
    n: grade.n,
    passoMm: grade.passo,
    origemMm: grade.origem,
    unidadeMm: UNIDADE_MM,
    sigmaMm: SIGMA_MM,
    malhas: parte.nomes,
    base64: codificarUint16(alturas, UNIDADE_MM),
  };
  return { dados, bruta, alturas };
}
