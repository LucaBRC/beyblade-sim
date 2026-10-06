// claude---(arcade-batalha)
// Filho do medir.ts: node trabalhador.ts <fatia> <de> <sementes> <estadios,..> [golpes] — imprime JSON de Medida[] da sua fatia.
// Pares: 10 de referência no BB-10; nos outros estádios só os 4 primeiros (custo).
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarContexto } from '../../visao/batalha.ts';
import { contextoDoEstadio } from '../fins/batalha.ts';
import { medirDuelo, type Medida } from './duelo.ts';

export const PARES: readonly [string, string][] = [
  ['storm-pegasus-105rf', 'rock-leone-145wb'], ['storm-pegasus-105rf', 'flame-libra-t125es'], ['rock-leone-145wb', 'flame-libra-t125es'],
  ['dark-wolf-df145fs', 'earth-eagle-145wd'], ['lightning-l-drago-100hf', 'storm-pegasus-105rf'], ['blitz-striker-100rsf', 'earth-eagle-145wd'],
  ['death-quetzalcoatl-125rdf', 'flame-libra-t125es'], ['rock-leone-145wb', 'rock-leone-145wb'], ['phantom-orion-b-d', 'twisted-tempo-145wd'],
  ['wing-pegasis-90wf', 'dark-bull-h145sd'],
];
const [fatia, de, sementes, estadios] = [Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4]), process.argv[5]!.split(',')];
const comGolpes = process.argv[6] === 'golpes';
const escalaOmega = Number(process.env.ESCALA_OMEGA ?? '1'); // multiplica o giro do lançador dos dois lados (a "força" do lançamento)
const dados = await carregarDadosNode();
if (process.env.TUNING) Object.assign(dados.tuning, JSON.parse(process.env.TUNING) as Record<string, number>); // ex.: TUNING='{"controles.barra.inicial":0}'
const jobs: [string, string, string, number][] = [];
for (const est of estadios) for (
  const [a, b] of est === 'bb10' ? PARES : PARES.slice(0, 4)
) for (let s = 1; s <= sementes; s++) jobs.push([est, s % 2 === 0 ? b : a, s % 2 === 0 ? a : b, s * 7919]);
const saida: Medida[] = [];
jobs.forEach(([est, a, b, s], k) => {
  if (k % de !== fatia) return;
  const base = est === 'bb10' ? criarContexto(dados, 'bb10') : contextoDoEstadio(dados, est);
  const ctx = { ...base, omegaLancador: base.omegaLancador * escalaOmega };
  saida.push(medirDuelo(ctx, dados, a, b, est, s, comGolpes));
});
process.stdout.write(JSON.stringify(saida));
