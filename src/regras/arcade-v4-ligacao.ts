// claude---(atributos-v4)
// A ligação do T1 (arcade-v4-choque.ts) no passo, só com `r.v4` (spec rascunhos/relatorios/balanceamento-v4.md §3.1). Duas pontas:
// - parBeys (antes do solver): o teto do par neste tick = a força natural (o candidato do impacto novo, ou o F guardado na moagem, com a abertura) com
//   o golpe por cima. O v_ap sai do c.v dos dois corpos: no parBeys ele é a velocidade de antes do solver (já com o antesDoSolver). Não do g.antes,
//   que aqui ainda é o do tick anterior e que o prepararGolpes zera depois do 1º golpe da rodada (crítica independente, A). O ganchoDoSolver grava o
//   mesmo c.v no g.antes logo depois, e é dele que o disparosCoice lê: a mesma grandeza (teste de consistência).
// - depois do solver (aplicarDano): disparosCoice → confirmarV4 (guarda a força natural dos pares que dispararam e marca o primeiroPar) → rearmar.
import type { Corpo } from '../sim/corpo.ts';
import type { RegrasArcade } from './arcade.ts';
import type { EstadoArcade } from './arcade-jogo.ts';
import { comGolpe, confirmarForca, forcaCandidata, forcaNatural, naAbertura, rearmar, vAproximacao } from './arcade-v4-choque.ts';

/**
 * O multiplicador que o limitarChoque recebe (o teto do par fica forcaChoque·multiplicador·dt = F·dt). Sem o v4 ou sem teto, o `tetoGolpe` de sempre.
 * Grava a força natural e o v_ap do par em e.choqueV4 (doTick, vApTick; fora do hash).
 */
export function golpeDoParV4(
  r: RegrasArcade, e: EstadoArcade, corpos: readonly Corpo[], i: number, j: number, tick: number, dt: number, tetoGolpe: number
): number {
  const v4 = r.v4;
  if (!v4 || r.forcaChoque === null) return tetoGolpe;
  const p = v4.choque, a = i < j ? i : j, b = i < j ? j : i, chave = a * corpos.length + b, ca = corpos[a] as Corpo, cb = corpos[b] as Corpo;
  const vAp = vAproximacao(ca.v, cb.v, ca.p, cb.p), armado = e.golpes.coiceTrava[chave] === 0;
  const candidata = forcaCandidata(p, ca.spec.massa, cb.spec.massa, vAp);
  const natural = forcaNatural(p, e.choqueV4, chave, armado, candidata, naAbertura(p, e.choqueV4, chave, tick * dt));
  e.choqueV4.doTick[chave] = natural; e.choqueV4.vApTick[chave] = vAp;
  return comGolpe(p, natural, tetoGolpe) / r.forcaChoque;
}

/** Depois do disparosCoice: guarda a força natural dos pares que dispararam neste passo e apaga a dos que rearmaram. Sem o v4, nada. */
export function confirmarV4(r: RegrasArcade, e: EstadoArcade, disparos: ReadonlySet<number> | null): void {
  if (!r.v4) return;
  if (disparos) for (const chave of disparos) confirmarForca(e.choqueV4, chave, e.choqueV4.doTick[chave] as number, true);
  rearmar(e.choqueV4, e.golpes.coiceTrava);
}
