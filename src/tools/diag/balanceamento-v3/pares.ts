// claude---(balanceamento-v3)
// Os 40 pares da medida: todos contra todos entre 9 beys (36 pares: os dois do topo, os do fundo e um de cada tipo) mais 4 pares
// extras dos dois do topo contra beys de fora. A triagem usa 8 pares topo × fundo e menos sementes.
export const NOVE = [
  'big-bang-pegasis-f-d', 'blitz-striker-100rsf', 'flame-libra-t125es', 'fang-leone-130w2d', 'hades-kerbecs-bd145ds', 'phantom-orion-b-d', 'dark-wolf-df145fs',
  'grand-cetus-wd145rs', 'lightning-l-drago-100hf'
];
const EXTRAS: [string, string][] = [
  ['rock-leone-145wb', 'blitz-striker-100rsf'], ['storm-pegasus-105rf', 'big-bang-pegasis-f-d'], ['earth-eagle-145wd', 'blitz-striker-100rsf'],
  ['storm-pegasus-105rf', 'blitz-striker-100rsf']
];
export const PARES_COMPLETO: [string, string][] = [...NOVE.flatMap((a, i) => NOVE.slice(i + 1).map((b): [string, string] => [a, b])), ...EXTRAS];
export const PARES_TRIAGEM: [string, string][] = [
  ['blitz-striker-100rsf', 'grand-cetus-wd145rs'], ['blitz-striker-100rsf', 'flame-libra-t125es'], ['big-bang-pegasis-f-d', 'dark-wolf-df145fs'],
  ['big-bang-pegasis-f-d', 'flame-libra-t125es'],
  ['blitz-striker-100rsf', 'big-bang-pegasis-f-d'], ['phantom-orion-b-d', 'grand-cetus-wd145rs'], ['hades-kerbecs-bd145ds', 'dark-wolf-df145fs'],
  ['fang-leone-130w2d', 'lightning-l-drago-100hf'],
];
