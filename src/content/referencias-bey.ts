// claude---(sistema-4d) as referências de um bey às peças (saiu de carregar.ts): cada peça existe, e o track
// combina com a ponta. Fundo 4D (X:D, F:D): a ponta inclui o track, então bey sem track pede ponta com `fundo4d`,
// e ponta com `fundo4d` não aceita track por cima.
import type { Bey, Tip } from './tipos.ts';

const CAMPOS = [
  ['face', 'faces'], ['clearWheel', 'clearWheels'], ['metalWheel', 'metalWheels'], ['track', 'tracks'], ['tip', 'tips'],
] as const;
type MapaDePecas = (typeof CAMPOS)[number][1];

/** Os erros do bey, `[campo, mensagem]` (vazio: o bey compila). */
export function errosDoBey(bey: Bey, existe: (mapa: MapaDePecas, id: string) => boolean, ponta: (id: string) => Tip | undefined): [string, string][] {
  const erros: [string, string][] = [];
  for (const [campo, mapa] of CAMPOS) {
    const id = bey.pecas[campo];
    if (id === undefined) continue; // só o track é opcional (o esquema garante os outros)
    if (!existe(mapa, id)) erros.push([`pecas.${campo}`, `peça '${id}' não existe`]);
  }
  if (erros.length > 0) return erros;
  const quatroD = ponta(bey.pecas.tip)?.fundo4d !== undefined;
  if (bey.pecas.track === undefined && !quatroD) erros.push(['pecas.track', `sem track, a ponta '${bey.pecas.tip}' precisa ser um fundo 4D (fundo4d)`]);
  if (bey.pecas.track !== undefined && quatroD) erros.push(['pecas.track', `a ponta '${bey.pecas.tip}' é um fundo 4D (inclui o track): tire o track`]);
  // claude---(sistema-4d) o modo que troca de ponta aponta para uma variante que a ponta tem
  const variantes = ponta(bey.pecas.tip)?.variantes ?? {};
  (bey.modos ?? []).forEach((m, i) => {
    if (m.ponta !== undefined && !Object.hasOwn(variantes, m.ponta)) erros.push(
      [`modos.${i}.ponta`, `a ponta '${bey.pecas.tip}' não tem a variante '${m.ponta}'`]
    );
  });
  return erros;
}
