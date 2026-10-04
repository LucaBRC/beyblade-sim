// claude---(arcade-status)
// O subconjunto da medida dos status: 4 de referência (um por tipo) × 10 beys que cobrem as pontas (afiada, bola, plana, borracha), as
// massas e os extremos da tabela de confrontos de 04-10-2026, mais os pares entre as 4 de referência. Ordem estável; sem espelhos.
import type { Dados } from '../../../content/carregar.ts';

export const REFERENCIAS = ['storm-pegasus-105rf', 'rock-leone-145wb', 'flame-libra-t125es', 'dark-wolf-df145fs'];
export const EXTRAS = [
  'blitz-striker-100rsf', 'grand-cetus-wd145rs', 'twisted-tempo-145wd', 'phantom-orion-b-d', 'death-quetzalcoatl-125rdf',
  'lightning-l-drago-100hf', 'mercury-anubis-85xf', 'hades-kerbecs-bd145ds', 'diablo-nemesis-x-d', 'kreis-cygnus-145wd',
];

export function paresDoSubconjunto(dados: Dados): [string, string][] {
  const ok = (ids: string[]): string[] => ids.filter((i) => dados.beys.has(i)), refs = ok(REFERENCIAS), saida: [string, string][] = [];
  for (let i = 0; i < refs.length; i++) for (let j = i + 1; j < refs.length; j++) saida.push([refs[i]!, refs[j]!]);
  for (const e of ok(EXTRAS)) for (const r of refs) saida.push([e, r]);
  return saida;
}
