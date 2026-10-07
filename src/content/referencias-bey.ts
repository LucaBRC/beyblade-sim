// claude---(sistema-4d) as referências de um bey às peças (saiu de carregar.ts): cada peça existe, e o track
// combina com a ponta. Fundo 4D (X:D, F:D): a ponta inclui o track, então bey sem track pede ponta com `fundo4d`,
// e ponta com `fundo4d` não aceita track por cima.
// claude---(modos-motor) e os modos: a malha que o modo troca existe, a altura do track cabe na faixa da peça, a roda do par bate
import type { Valor } from './autoria.ts';
import type { Bey, ModoBey, Tip, Track } from './tipos.ts';

const CAMPOS = [
  ['face', 'faces'], ['clearWheel', 'clearWheels'], ['metalWheel', 'metalWheels'], ['track', 'tracks'], ['tip', 'tips'],
] as const;
type MapaDePecas = (typeof CAMPOS)[number][1];
/** claude---(modos-motor) os mapas que `existe` conhece: os das peças e o das geometrias (a malha que um modo troca) */
export type MapaDeExistencia = MapaDePecas | 'geometrias';

/** m → texto em mm, no jeito do projeto (vírgula decimal, sem zero à toa: 10,5 · 16) */
const emMm = (m: number): string => String(+(m * 1000).toFixed(3)).replace('.', ',');

/** claude---(modos-motor) os erros de um modo que troca a malha ou a altura do track, e o do par com a roda: `[campo, mensagem]` */
function errosDoModo(
  bey: Bey, m: ModoBey, i: number, existe: (mapa: MapaDeExistencia, id: string) => boolean, trilha: (id: string) => Track | undefined,
): [string, string][] {
  const erros: [string, string][] = [];
  const malha = (campo: 'geometriaDaClear' | 'geometriaDoTrack'): void => {
    const id = m[campo];
    if (id !== undefined && !existe('geometrias', id)) erros.push([`modos.${i}.${campo}`, `geometria '${id}' não existe`]);
  };
  malha('geometriaDaClear');
  const semTrack = (campo: string): boolean => {
    if (bey.pecas.track !== undefined) return false;
    erros.push([`modos.${i}.${campo}`, 'o bey não tem track (fundo 4D): não há track para mudar neste modo']);
    return true;
  };
  if (m.geometriaDoTrack !== undefined && !semTrack('geometriaDoTrack')) malha('geometriaDoTrack');
  if (m.alturaDoTrack !== undefined && !semTrack('alturaDoTrack')) {
    const id = bey.pecas.track as string, faixa = trilha(id)?.faixaDeAltura, v: Valor = m.alturaDoTrack;
    const [lo, hi] = 'si' in v ? [v.si, v.si] : [v.min, v.max];
    if (!faixa) erros.push([`modos.${i}.alturaDoTrack`, `o track '${id}' não declara faixa de altura (faixaDeAltura)`]);
    else if (lo < faixa.de.si || hi > faixa.ate.si) erros.push([
      `modos.${i}.alturaDoTrack`,
      `${lo === hi ? emMm(lo) : `${emMm(lo)} a ${emMm(hi)}`} mm fora da faixa do track '${id}' (${emMm(faixa.de.si)} a ${emMm(faixa.ate.si)} mm)`,
    ]);
  }
  if (m.soComRoda !== undefined && m.soComRoda !== bey.pecas.metalWheel) erros.push(
    [`modos.${i}.soComRoda`, `o modo só existe com a roda '${m.soComRoda}', e este bey usa a '${bey.pecas.metalWheel}'`]
  );
  return erros;
}

/** Os erros do bey, `[campo, mensagem]` (vazio: o bey compila). `trilha` dá o track pelo id (a faixa de altura dos modos). */
export function errosDoBey(
  bey: Bey, existe: (mapa: MapaDeExistencia, id: string) => boolean, ponta: (id: string) => Tip | undefined,
  trilha: (id: string) => Track | undefined = () => undefined,
): [string, string][] {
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
    erros.push(...errosDoModo(bey, m, i, existe, trilha)); // claude---(modos-motor)
  });
  return erros;
}
