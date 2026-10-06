// claude---(confrontos)
// Os pares do escopo: `referencia` = todos contra os 6 de referência; `todos` = todos × todos (com o espelho). Ordem estável.
import type { Dados } from '../../../content/carregar.ts';

/** 6 de referência: ataque, defesa, stamina, equilíbrio (os 4 do diag de fins) e dois de borda (L-Drago e um ataque pesado). */
export const REFERENCIA = [
  'storm-pegasus-105rf', 'rock-leone-145wb', 'flame-libra-t125es', 'dark-wolf-df145fs', 'lightning-l-drago-100hf', 'earth-eagle-145wd'
];

export const idsOrdenados = (dados: Dados): string[] => [...dados.beys.keys()].sort();

export function paresDoEscopo(dados: Dados, escopo: string): [string, string][] {
  const ids = idsOrdenados(dados), saida: [string, string][] = [];
  const ref = REFERENCIA.filter((r) => ids.includes(r));
  if (escopo === 'referencia') {
    for (const id of ids) for (const r of ref) if (id <= r || !ref.includes(id)) saida.push([id, r]);
    return saida;
  }
  for (let i = 0; i < ids.length; i++) for (let j = i; j < ids.length; j++) saida.push([ids[i]!, ids[j]!]);
  return saida;
}
