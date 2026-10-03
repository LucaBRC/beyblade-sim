// claude---(ponta-johnson)
// Rigidez de inclinação da ponta plana: a face de raio a é uma punção plana circular rígida sobre um semi-espaço elástico
// (Johnson 1985, Contact Mechanics, cap. 5). Inclinada de θ, resiste com M = k·θ, k = (4/3)·E*·a³. A pressão é
// p = N/(2πa√(a² − r²)) + 3M·r·cosφ/(2πa³√(a² − r²)); o momento da 2ª parcela é M, e o lado de cima descola quando o
// coeficiente da raiz se anula, em M/N = a/3. O sim tira daí o centro de pressão e = min(a, k·s/N) (src/sim/tips/disco.ts).
// E* = 1/((1 − ν₁²)/E₁ + (1 − ν₂²)/E₂) (Johnson 1985, §4.2), do par material da ponta × estádio.
import type { FormaPonta, Material } from '../sim/bey-spec.ts';
import type { Fisica } from './tipos.ts';
import { resolver } from './carregar.ts';

/** Material da ponta: borracha na forma borracha, plástico nas outras (o mesmo de materialDaPonta, src/sim/fatos-contato.ts). */
export const materialDaPontaDado = (forma: FormaPonta): Material => (forma === 'borracha' ? 'borracha' : 'plastico');

/** O chão do estádio, para o E* da ponta: plástico (suposição; é o material do chão nos fatos de contato). */
export const MATERIAL_DO_ESTADIO: Material = 'plastico';

/** E* do par ponta × estádio, Pa. Chaves do tuning: fisica.elasticidade.<material>.E | nu. */
export function moduloEfetivoPonta(fisica: Fisica, forma: FormaPonta, tuning: Record<string, number>): number {
  const el = fisica.elasticidade;
  if (!el) throw new Error('data/fisica.ts sem `elasticidade`: a ponta plana precisa do E* do par ponta × estádio');
  const lado = (m: Material): number => {
    const nu = resolver(el[m].nu, `fisica.elasticidade.${m}.nu`, tuning);
    return (1 - nu * nu) / resolver(el[m].E, `fisica.elasticidade.${m}.E`, tuning);
  };
  return 1 / (lado(materialDaPontaDado(forma)) + lado(MATERIAL_DO_ESTADIO));
}

/** k = (4/3)·E*·a³, N·m/rad, nas pontas de disco (flat, borracha). Bola e afiada não usam: 0 se não houver elasticidade. */
export function rigidezInclinacao(fisica: Fisica, forma: FormaPonta, a: number, tuning: Record<string, number>): number {
  const disco = forma === 'flat' || forma === 'borracha';
  if (!disco && !fisica.elasticidade) return 0;
  return (4 / 3) * moduloEfetivoPonta(fisica, forma, tuning) * a * a * a;
}
