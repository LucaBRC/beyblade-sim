// claude---(g4-defesa)
// Piloto: (1) a rodada do g4-defesa sem transformação bate com novaRodada da tela (hash do mundo, tick a tick amostrado);
// (2) o custo em CPU de um duelo, com e sem o Coletor; (3) quais variantes mudam o hash da semente 1 (as sem efeito não vão ao lote).
//   node src/tools/diag/g4-defesa/piloto.ts [segundos=12]
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { DT, hashMundo } from '../../../sim/mundo.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { avancar, criarContexto, novaRodada } from '../../visao/batalha.ts';
import { duelar } from './duelo.ts';
import { rodadaG4 } from './rodada.ts';
import { BASE_EXE, VARIANTES, transformarDe } from './variantes.ts';

const segundos = Number(process.argv[2] ?? '12');
const PAR = ['rock-leone-145wb', 'flame-libra-t125es'] as const;
const dados = await carregarDadosNode();
Object.assign(dados.tuning, BASE_EXE);
const ctx = criarContexto(dados, 'bb10');

// (1) identidade
const a = novaRodada(ctx, PAR[0], PAR[1], 1, compilarArcade(dados)), b = rodadaG4(ctx, PAR, 1);
let iguais = true;
for (let t = 0; t < 6000; t++) {
  avancar(a, ctx); avancar(b, ctx);
  if (t % 500 === 499 && hashMundo(a.mundo) !== hashMundo(b.mundo)) { iguais = false; console.log(`hash diverge no tick ${t + 1}`); break; }
}
console.log(`identidade com novaRodada (6000 ticks): ${iguais ? 'ok' : 'FALHOU'}`);

// (2) custo
for (const col of [true, false]) {
  const d = duelar(ctx, PAR, 1, {}, segundos, col);
  console.log(
    `duelo ${segundos} s de teto, coletor ${col}: fim ${d.fim} em ${d.duracao.toFixed(1)} s, cpu ${d.cpuS.toFixed(2)} s (${
      (d.duracao / DT / d.cpuS / 1000).toFixed(1)
    } mil ticks/s)`
  );
}

// (3) efeito
const base = duelar(ctx, PAR, 1, {}, 3, false).hash;
for (const v of VARIANTES) {
  const salvo = Object.fromEntries(Object.keys(v.tuning).map((k) => [k, dados.tuning[k]])) as Record<string, number | undefined>;
  Object.assign(dados.tuning, v.tuning);
  const ctxV = criarContexto(dados, 'bb10');
  const h = duelar(
    ctxV, PAR, 1, { ...v.opcoes, ...(transformarDe(v, PAR, ['D', 'S']) ? { transformar: transformarDe(v, PAR, ['D', 'S'])! } : {}) }, 3, false
  ).hash;
  console.log(`${v.id.padEnd(6)} hash(3 s) ${h === base ? 'IGUAL à base' : 'difere'}`);
  for (const [k, x] of Object.entries(salvo)) { if (x === undefined) delete dados.tuning[k]; else dados.tuning[k] = x; }
}
