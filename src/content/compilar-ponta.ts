// claude---(sistema-4d) o contato da ponta (data) → PontaSpec (sim). Saiu de compilar-bey.ts sem mudar a conta.
// `chave` é o prefixo das chaves de tuning (tips.<id> para a ponta da peça).
import type { PontaSpec } from '../sim/bey-spec.ts';
import { resolver } from './carregar.ts';
import { rigidezInclinacao } from './rigidez-ponta.ts'; // claude---(ponta-johnson)
import type { Valor } from './autoria.ts'; // claude---(ray-striker)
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

/** claude---(ray-striker) a composta resolvida (as chaves contam como usadas mesmo desligada: o catálogo as acha), e se o toggle a liga */
function compostaDaPonta(t: ContatoDaPonta, ch: (campo: string) => string, fisica: Fisica, tuning: Record<string, number>) {
  if (!t.composta) return undefined;
  const k = t.composta, r = (v: Valor, campo: string): number => resolver(v, ch(campo), tuning);
  return {
    ligada: !!fisica.pontaCsComposta && resolver(fisica.pontaCsComposta, 'fisica.pontaCsComposta', tuning) > 0.5,
    atritoApice: r(k.atritoApice, 'composta.atritoApice'), raioGiroApice: r(k.raioGiroApice, 'composta.raioGiroApice'),
    anel: {
      raio: r(k.anel.raio, 'composta.anel.raio'), folga: r(k.anel.folga, 'composta.anel.folga'),
      atrito: r(k.anel.atrito, 'composta.anel.atrito'), raioGiro: r(k.anel.raioGiro, 'composta.anel.raioGiro'),
      correcaoMaxima: r(k.anel.correcaoMaxima, 'composta.anel.correcaoMaxima'),
    },
  };
}

function baseDaPonta(
  t: ContatoDaPonta, ch: (campo: string) => string, raioPonta: number, fisica: Fisica, tuning: Record<string, number>,
): PontaSpec {
  // claude---(ray-striker) toggle de física (0/1, limiar 0,5): a CS composta troca o ápice por plástico (μ e raioGiro da S) e acrescenta o anel.
  // Desligado, ou sem `composta`, o spec é o de hoje (o campo `anel` nem existe)
  const c = compostaDaPonta(t, ch, fisica, tuning), k = c?.ligada ? c : undefined;
  return {
    forma: t.forma,
    raio: raioPonta,
    atrito: k ? k.atritoApice : resolver(t.atrito, ch('atrito'), tuning),
    raioGiro: k ? k.raioGiroApice : resolver(t.raioGiro, ch('raioGiro'), tuning),
    // claude---(ponta-johnson) k = (4/3)·E*·a³ da punção plana inclinada (rigidez-ponta.ts); aposenta o anguloTransicao
    rigidezInclinacao: rigidezInclinacao(fisica, t.forma, raioPonta, tuning),
    // claude---(tirar-ponta-solta) só de design (v3), não é física
    ...(t.estabilidadeLivre ? { estabilidadeLivre: resolver(t.estabilidadeLivre, ch('estabilidadeLivre'), tuning) } : {}),
    // claude---(wd-crista) toggle de física (0/1, limiar 0,5): só a bola usa; desligado o campo nem existe (spec e hash iguais)
    ...(k ? { anel: k.anel } : {}),
    ...(
      t.forma === 'bola' && fisica.contatoBolaExato && resolver(fisica.contatoBolaExato, 'fisica.contatoBolaExato', tuning) > 0.5 ? { contatoExato: true } : {}
    ),
  };
}
