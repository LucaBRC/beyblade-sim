// claude---(oraculo-mujoco)
// Leitura dos JSONs que o oráculo em Python grava (oraculo/resultados/<cenario>.json) e a conferência
// de que eles foram feitos com os números atuais do corpo e dos cenários.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CENARIOS } from './parametros.ts';
import type { CorpoDoOraculo } from './parametros.ts';

/** oraculo/ na raiz do repositório (src/tools/oraculo → três níveis acima). */
export const PASTA_ORACULO = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', '..', 'oraculo');
export const ARQUIVO_PARAMETROS = join(PASTA_ORACULO, 'parametros.json');

export type NomeCenario = keyof typeof CENARIOS;

interface Base { cenario: NomeCenario; mujoco: string; corpo: CorpoDoOraculo; parametros: unknown }

export interface Nutacao { excursao: number; picoAPico: number | null; frequencia: number | null }

export interface ResultadoPrecessaoMj extends Base {
  /** a linha convergida (passo menor), contra a qual o teste confere */
  referencia: { integrador: string; dt: number };
  linhas: {
    raio: number; integrador: string; dt: number; precessao: number; omega3: number; nutacao: Nutacao; deriva: number;
    analitico: { lenta: number; exata: number; nutacaoPicoAPico: number; nutacaoFrequencia: number };
  }[];
}

export interface ResultadoContensouMj extends Base {
  /** u: null = sem giro (u infinito) */
  pontos: {
    u: number | null; uMedio: number | null; forca: number; torque: number;
    /** (F/μN)² + (M/(μN·(2/3)a))², em raiz: 1 = na borda do cone elíptico */
    naBorda: number; fracaoContato: number; alturaMax: number; normalMaxSobreMg: number;
    integral: { forca: number; torque: number }; serie: number | null; elipse: { forca: number; torque: number };
  }[];
  /** impratio → [u, F/(μN), M/(μN·a)] no primeiro pouso */
  sensibilidadeImpratio: Record<string, [number | null, number, number][]>;
}

export interface ResultadoChoqueMj extends Base {
  /** restituição pedida e o amortecimento que o MuJoCo precisou para ela */
  calibracao: { dampratio: number; eSemAtrito: number };
  casos: {
    nome: string; mujoco: { vxA: number; vxB: number; vyA: number; vyB: number; wA: number; wB: number; e: number };
    analitico: { vxA: number; vxB: number; vyA: number; vyB: number; wA: number; wB: number; gruda: boolean };
  }[];
}

export interface Resultados { precessao: ResultadoPrecessaoMj; contensou: ResultadoContensouMj; choque: ResultadoChoqueMj }

export function lerResultado<N extends NomeCenario>(nome: N): Resultados[N] | null {
  const arquivo = join(PASTA_ORACULO, 'resultados', `${nome}.json`);
  if (!existsSync(arquivo)) return null;
  return JSON.parse(readFileSync(arquivo, 'utf8')) as Resultados[N];
}

/** null se o JSON foi feito com o corpo e os parâmetros atuais; senão, o que mudou. */
export function conferirParametros(r: Base, corpo: CorpoDoOraculo, nome: NomeCenario): string | null {
  for (const k of Object.keys(corpo) as (keyof CorpoDoOraculo)[]) {
    if (Math.abs(r.corpo[k] / corpo[k] - 1) > 1e-9) return `corpo.${k} mudou (${r.corpo[k]} → ${corpo[k]}): regenere o oráculo`;
  }
  if (JSON.stringify(r.parametros) !== JSON.stringify(CENARIOS[nome])) return `parâmetros de ${nome} mudaram: regenere o oráculo`;
  return null;
}

/** Erro relativo em %, com sinal (a − b)/b. */
export const erroPct = (a: number, b: number): number => (100 * (a - b)) / b;
