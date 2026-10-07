// claude---(atributos-v4)
// A grade offline do β_I do T3 (docs/medidas/b-final/REGRA-BETA.md, (c)): das entradas cruas do g no 1º tick de cada impacto (|L| e DEF dos 2
// corpos, gravadas pelo teto.ts), recalcula o g para cada (β_I, kD) sem rodar o sim, porque g = fatorEquilibrio(β_I, |L_i|, |L_j|) ·
// fatorDefesa(kD, DEF_i) é uma função pura delas. Por combinação: a fração de impactos com o g cru (o maior dos 2) > gMax e o efeito do T3,
// a média de |ln g| nos 2 corpos com o g preso no gMax. A escolha segue a regra (commitada antes da medida).
//   node src/tools/diag/triangulo/grade-beta.ts docs/medidas/triangulo/<nome>.json
import { readFileSync } from 'node:fs';
import { fatorEquilibrio } from '../../../regras/arcade-equilibrio.ts';
import { fatorDefesa, gPreso } from '../../../regras/arcade-v4-tombo.ts';

/** as entradas do g de um impacto: |L| antes do solver e a DEF (o multiplicador) dos 2 corpos */
export interface EntradaG { readonly La: number; readonly Lb: number; readonly Da: number; readonly Db: number }
export interface Celula { readonly beta: number; readonly kD: number; readonly fracCru: number; readonly efeito: number; readonly passa: boolean }

export const GRADE_BETA = [2, 1.5, 1, 0.5] as const, GRADE_KD = [0.5, 0] as const;

export function celula(es: readonly EntradaG[], beta: number, kD: number, gMax = 1.5, limite = 0.05): Celula {
  let acima = 0, soma = 0;
  for (const e of es) {
    const ga = fatorEquilibrio(beta, e.La, e.Lb) * fatorDefesa(kD, e.Da), gb = fatorEquilibrio(beta, e.Lb, e.La) * fatorDefesa(kD, e.Db);
    if (Math.max(ga, gb) > gMax) acima++;
    soma += Math.abs(Math.log(gPreso(ga, gMax))) + Math.abs(Math.log(gPreso(gb, gMax)));
  }
  const n = Math.max(1, es.length), fracCru = acima / n;
  return { beta, kD, fracCru, efeito: soma / (2 * n), passa: fracCru <= limite };
}

export const grade = (es: readonly EntradaG[]): Celula[] => GRADE_BETA.flatMap((b) => GRADE_KD.map((k) => celula(es, b, k)));

/** A ordem da escolha: entre as que passam, a de maior efeito; empate (dentro de 10% relativo do maior que sobra) → kD 0,5, depois o maior β_I.
 * A 1ª é a escolhida; a 2ª, a da descida da confirmação. Vazia = nenhuma passa (β_I 0,5 com kD 0, e o caso vai ao dono). */
export function ordemDaEscolha(cs: readonly Celula[]): Celula[] {
  const resto = cs.filter((c) => c.passa), ordem: Celula[] = [];
  while (resto.length) {
    const max = Math.max(...resto.map((c) => c.efeito));
    const empate = resto.filter((c) => c.efeito >= 0.9 * max).sort((x, y) => y.kD - x.kD || y.beta - x.beta);
    const c = empate[0]!;
    ordem.push(c); resto.splice(resto.indexOf(c), 1);
  }
  return ordem;
}

if (process.argv[1]?.endsWith('grade-beta.ts')) {
  const duelos = (JSON.parse(readFileSync(process.argv[2]!, 'utf8')) as { duelos: { entradas?: EntradaG[] }[] }).duelos;
  const es = duelos.flatMap((d) => d.entradas ?? []), cs = grade(es), ordem = ordemDaEscolha(cs);
  console.log(`${es.length} impactos\n\n| β_I | kD | g cru > 1,5 | efeito (média de |ln g|) | passa (≤ 5%) |\n|--:|--:|--:|--:|---|`);
  for (const c of cs) console.log(`| ${c.beta} | ${c.kD} | ${(100 * c.fracCru).toFixed(1)}% | ${c.efeito.toFixed(4)} | ${c.passa ? 'sim' : 'não'} |`);
  console.log(`\nordem da escolha: ${ordem.length ? ordem.map((c) => `β_I ${c.beta}, kD ${c.kD}`).join(' → ') : 'nenhuma passa: β_I 0,5 com kD 0, ao dono'}`);
}
