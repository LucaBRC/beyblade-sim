// claude---(sistema-4d) o contato da ponta (data) → PontaSpec (sim). Saiu de compilar-bey.ts sem mudar a conta.
// `chave` é o prefixo das chaves de tuning (tips.<id> para a ponta da peça).
import type { PontaSpec } from '../sim/bey-spec.ts';
import { resolver } from './carregar.ts';
import { rigidezInclinacao } from './rigidez-ponta.ts'; // claude---(ponta-johnson)
import type { ContatoDaPonta, Fisica } from './tipos.ts';

export function compilarContatoPonta(t: ContatoDaPonta, chave: string, fisica: Fisica, tuning: Record<string, number>): PontaSpec {
  const ch = (campo: string) => `${chave}.${campo}`;
  const raioPonta = resolver(t.raio, ch('raio'), tuning); // claude---(ponta-johnson) o k usa o raio
  return {
    forma: t.forma,
    raio: raioPonta,
    atrito: resolver(t.atrito, ch('atrito'), tuning),
    raioGiro: resolver(t.raioGiro, ch('raioGiro'), tuning),
    // claude---(ponta-johnson) k = (4/3)·E*·a³ da punção plana inclinada (rigidez-ponta.ts); aposenta o anguloTransicao
    rigidezInclinacao: rigidezInclinacao(fisica, t.forma, raioPonta, tuning),
    solta: t.solta ?? false,
    // claude---(content-1b) eixo interno só vale na ponta solta; sem dado, 0
    atritoInterno: t.solta && t.atritoInterno ? resolver(t.atritoInterno, ch('atritoInterno'), tuning) : 0,
    raioInterno: t.solta && t.raioInterno ? resolver(t.raioInterno, ch('raioInterno'), tuning) : 0,
  };
}
