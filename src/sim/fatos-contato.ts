// claude---(fatos-contato)
// Fato 'contato': lido DEPOIS do solver, dos ContatoImpulso já resolvidos e do jn acumulado de cada um.
// Só lê (não mexe em corpo nem em contato): ligar ou desligar não muda o hash do mundo.
// Quem monta os contatos dá o rótulo (par e materiais) de cada um, no mesmo índice da lista.

import { sub, scale, dot, len } from '../core/vec3.ts';
import type { Material } from './bey-spec.ts';
import type { Fato, ParDeContato } from './comandos.ts';
import type { Corpo } from './corpo.ts';
import { omega, velocidadeNoPonto } from './corpo.ts';
import type { ContatoImpulso } from './impulsos.ts';
import { pontaAtiva } from './ponta-ativa.ts'; // claude---(sistema-4d)

export interface FatosContato {
  /** emite o fato 'contato' dos contatos ativos a cada `cada` ticks (inteiro >= 1) */
  readonly cada: number;
}

export function validarFatosContato(o: FatosContato | undefined): void {
  if (o !== undefined && !(Number.isInteger(o.cada) && o.cada >= 1)) throw new Error(`fatosContato.cada ${o.cada}: precisa ser um inteiro >= 1`);
}

export interface RotuloContato {
  readonly par: ParDeContato;
  /** de a e de b; no chão, plástico */
  readonly materiais: readonly [Material, Material];
}

/** O estádio é de plástico; a ponta de borracha é de borracha, as demais contam como plástico (a spec não guarda o material da ponta). */
export const materialDaPonta = (c: Corpo): Material => (pontaAtiva(c).forma === 'borracha' ? 'borracha' : 'plastico'); // claude---(sistema-4d) a ativa

/**
 * Um fato por contato com jn > 0. impulsos[i] = jn do contato i no passo, N·s (saída de resolverContatos).
 * Chamar com os corpos como o solver os deixou, antes de integrar: a velocidade no ponto é a de depois da resolução.
 */
export function fatosDeContato(
  tick: number, contatos: readonly ContatoImpulso[], impulsos: readonly number[],
  rotulos: readonly (RotuloContato | undefined)[], corpos: readonly Corpo[], dt: number,
): Fato[] {
  const fatos: Fato[] = [];
  contatos.forEach((k, i) => {
    const jn = impulsos[i] as number;
    const rotulo = rotulos[i];
    if (jn <= 0 || !rotulo) return;
    const va = velocidadeNoPonto(k.a, sub(k.ponto, k.a.p));
    const vrel = k.b ? sub(va, velocidadeNoPonto(k.b, sub(k.ponto, k.b.p))) : va;
    const tangencial = sub(vrel, scale(k.normal, dot(vrel, k.normal)));
    const w = k.b ? sub(omega(k.a), omega(k.b)) : omega(k.a);
    fatos.push({
      tick, tipo: 'contato', a: corpos.indexOf(k.a), b: k.b ? corpos.indexOf(k.b) : -1, par: rotulo.par,
      ponto: k.ponto, tocado: k.tocado ?? k.ponto, // claude---(crista-normal) onde a superfície é tocada
      normal: k.normal, forca: jn / dt, deslizamento: len(tangencial), giroRelativo: dot(w, k.normal),
      materiais: rotulo.materiais,
    });
  });
  return fatos;
}
