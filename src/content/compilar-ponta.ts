// claude---(sistema-4d) o contato da ponta (data) → PontaSpec (sim). Saiu de compilar-bey.ts sem mudar a conta.
// `chave` é o prefixo das chaves de tuning (tips.<id> para a ponta da peça).
import type { PontaSpec } from '../sim/bey-spec.ts';
import { resolver } from './carregar.ts';
import { rigidezInclinacao } from './rigidez-ponta.ts'; // claude---(ponta-johnson)
import type { ContatoDaPonta, Fisica } from './tipos.ts';

/**
 * A troca pelo giro vira `troca` no PontaSpec, com a ponta de baixo compilada com o prefixo `<chave>.troca.ponta`.
 * Numa cadeia, cada `abaixoDe` precisa ser > 0 e menor que o de cima (senão um nível nunca fica ativo): erro.
 */
export function compilarContatoPonta(
  t: ContatoDaPonta, chave: string, fisica: Fisica, tuning: Record<string, number>, teto = Infinity,
): PontaSpec {
  const ch = (campo: string) => `${chave}.${campo}`;
  const raioPonta = resolver(t.raio, ch('raio'), tuning); // claude---(ponta-johnson) o k usa o raio
  const base = baseDaPonta(t, ch, raioPonta, fisica, tuning);
  if (!t.troca) return base;
  const abaixoDe = resolver(t.troca.abaixoDe, ch('troca.abaixoDe'), tuning);
  if (!(abaixoDe > 0 && abaixoDe < teto)) {
    throw new Error(`${ch('troca.abaixoDe')} = ${abaixoDe} rad/s: precisa ser > 0 e menor que o da troca de cima (${teto})`);
  }
  return { ...base, troca: { abaixoDe, ponta: compilarContatoPonta(t.troca.ponta, ch('troca.ponta'), fisica, tuning, abaixoDe) } };
}

function baseDaPonta(
  t: ContatoDaPonta, ch: (campo: string) => string, raioPonta: number, fisica: Fisica, tuning: Record<string, number>,
): PontaSpec {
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
    // claude---(wd-crista) toggle de física (0/1, limiar 0,5): só a bola usa; desligado o campo nem existe (spec e hash iguais)
    ...(t.forma === 'bola' && fisica.contatoBolaExato && resolver(fisica.contatoBolaExato, 'fisica.contatoBolaExato', tuning) > 0.5 ? { contatoExato: true } : {}),
  };
}
