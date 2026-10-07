// claude---(testes-camadas) Contrato dos assets dos testes pesados: o que lê o acervo ou public/modelos PULA quando o recurso falta (agente na worktree,
// nuvem). Com PORTAO_EXIGE_ASSETS=1 (o portão, quando roda os pesados, e o app:pacote) a falta vira FALHA, com a lista do que falta.
// O nome do teste e o corpo são os de sempre: só o destino da falta muda (pular ou falhar).
import { existsSync } from 'node:fs';
import { describe, it } from 'vitest';

export const EXIGE_ASSETS = process.env.PORTAO_EXIGE_ASSETS === '1';

export type Destino = 'roda' | 'pula' | 'falha';

/** Puro: o que fazer com um teste que precisa de recursos, dado o que falta e se o portão exige. */
export const destinoDoAsset = (faltam: readonly string[], exige: boolean): Destino => (faltam.length === 0 ? 'roda' : exige ? 'falha' : 'pula');

/** Os caminhos (absolutos) que não existem. */
export const ausentes = (...caminhos: string[]): string[] => caminhos.filter((c) => !existsSync(c));

export const mensagemFaltam = (faltam: readonly string[]): string => `PORTAO_EXIGE_ASSETS=1: faltam ${faltam.length} recurso(s):\n  - ${faltam.join('\n  - ')}`;

/** Para o teste que, sem o recurso, só retorna (passa sem conferir): com a variável, falha. */
export function exigir(faltam: readonly string[], exige = EXIGE_ASSETS): void {
  if (destinoDoAsset(faltam, exige) === 'falha') throw new Error(mensagemFaltam(faltam));
}

/** `describe.skipIf(faltam.length > 0)`; com a variável, um teste só, que falha dizendo o que falta. */
export function describeAssets(nome: string, faltam: readonly string[], fn: () => void, exige = EXIGE_ASSETS): void {
  const d = destinoDoAsset(faltam, exige);
  if (d === 'roda') describe(nome, fn);
  else if (d === 'pula') describe.skip(nome, fn);
  else describe(nome, () => { it('os recursos exigidos existem', () => exigir(faltam, true)); });
}

/** `it.skipIf(faltam.length > 0)`; com a variável, o teste falha dizendo o que falta. */
export function itAssets(nome: string, faltam: readonly string[], fn: () => void | Promise<void>, timeout?: number, exige = EXIGE_ASSETS): void {
  const d = destinoDoAsset(faltam, exige);
  if (d === 'roda') it(nome, fn, timeout);
  else if (d === 'pula') it.skip(nome, fn);
  else it(nome, () => exigir(faltam, true));
}
