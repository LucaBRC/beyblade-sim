// claude---(lancamento-forca)
// Medida leve da força do lançamento (batalha ao vivo: novaRodada + avancar, BB-10, preset Arcade de hoje). Uso:
//   node src/tools/diag/lancamento-forca/medir.ts [saida.json] [sementes=3]
// Faixas de força (os dois lados na mesma força, toggle ligado) e CPU × CPU escolhendo pelo tipo do bey (níveis 1, 2 e 3; sem golpes),
// contra o padrão desligado. Os 10 pares de referência de arcade-batalha/trabalhador.ts; lados alternados; sementes s·7919.
// Filhos: `node medir.ts filho <k> <de> <sementes>` imprime o JSON da sua fatia. Só leitura (nada aqui muda regra, dado ou sim).
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { DT } from '../../../sim/mundo.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { avancar, criarContexto, novaRodada } from '../../visao/batalha.ts';
import { forcasDaRodada } from '../../visao/forca-rodada.ts';

export interface Config { readonly nome: string; readonly tuning: Record<string, number>; readonly cpu: boolean }
export interface Duelo {
  readonly config: string; readonly a: string; readonly b: string; readonly semente: number; readonly fim: string; readonly vencedor: 0 | 1 | null;
  readonly duracao: number; readonly forcas: readonly [number, number]
}

const LIGADO = { 'arcade.lancador.ligado': 1 };
const jog = (x: number): Config => (
  { nome: `jogador ${x}`, tuning: { ...LIGADO, 'arcade.lancador.forcaJogador': x, ...(x > 1 ? { 'arcade.lancador.forcaMax': x } : {}) }, cpu: false }
);
const cpu = (n: number): Config => ({ nome: `CPU nível ${n}`, tuning: { ...LIGADO, 'controles.cpu.nivel': n }, cpu: true });
export const CONFIGS: readonly Config[] = [
  { nome: 'desligado (padrão)', tuning: {}, cpu: false }, jog(0.6), jog(0.8), jog(1), jog(1.2), cpu(1), cpu(2), cpu(3)
];
export const TETO_S = 75;
/** os 10 pares de referência (a mesma lista de arcade-batalha/trabalhador.ts, que roda ao ser importado) */
const PARES: readonly [string, string][] = [
  ['storm-pegasus-105rf', 'rock-leone-145wb'], ['storm-pegasus-105rf', 'flame-libra-t125es'], ['rock-leone-145wb', 'flame-libra-t125es'],
  ['dark-wolf-df145fs', 'earth-eagle-145wd'], ['lightning-l-drago-100hf', 'storm-pegasus-105rf'], ['blitz-striker-100rsf', 'earth-eagle-145wd'],
  ['death-quetzalcoatl-125rdf', 'flame-libra-t125es'], ['rock-leone-145wb', 'rock-leone-145wb'], ['phantom-orion-b-d', 'twisted-tempo-145wd'],
  ['wing-pegasis-90wf', 'dark-bull-h145sd'],
];

if (process.argv[2] === 'filho') {
  const [k, de, sementes] = [Number(process.argv[3]), Number(process.argv[4]), Number(process.argv[5])];
  const dados = await carregarDadosNode();
  const base = { ...dados.tuning }, saida: Duelo[] = [];
  let n = 0;
  for (const c of CONFIGS) for (const [a0, b0] of PARES) for (let s = 1; s <= sementes; s++, n++) {
    if (n % de !== k) continue;
    dados.tuning = { ...base, ...c.tuning };
    const [a, b] = s % 2 === 0 ? [b0, a0] : [a0, b0], semente = s * 7919, ctx = criarContexto(dados, 'bb10');
    const r = novaRodada(ctx, a, b, semente, compilarArcade(dados), [], undefined, c.cpu ? [true, true] : undefined, false);
    while (!r.resultado && r.mundo.tick < TETO_S / DT) avancar(r, ctx);
    const forcas = forcasDaRodada(dados, compilarArcade(dados).lancador, [a, b], semente, c.cpu ? [true, true] : undefined); // as mesmas que a rodada usou
    const res = r.resultado;
    saida.push(
      { config: c.nome, a, b, semente, fim: res ? res.finalizacao : 'teto', vencedor: res?.vencedor ?? null, duracao: res ? res.tick * DT : TETO_S, forcas }
    );
  }
  process.stdout.write(JSON.stringify(saida));
} else {
  const [saida = 'lancamento-forca.json', sementes = '3'] = process.argv.slice(2);
  const filhos = availableParallelism();
  const roda = (k: number): Promise<Duelo[]> => new Promise((ok, erro) => {
    const f = spawn(
      process.execPath, [new URL(import.meta.url).pathname, 'filho', String(k), String(filhos), sementes], { stdio: ['ignore', 'pipe', 'inherit'] }
    );
    const p: Buffer[] = [];
    f.stdout.on('data', (x: Buffer) => p.push(x));
    f.on('close', (c) => (c === 0 ? ok(JSON.parse(Buffer.concat(p).toString()) as Duelo[]) : erro(new Error(`filho ${k}: ${c}`))));
  });
  const t0 = performance.now();
  const tudo = (await Promise.all(Array.from({ length: filhos }, (_, k) => roda(k)))).flat();
  writeFileSync(saida, JSON.stringify(tudo));
  console.log(`${tudo.length} duelos em ${((performance.now() - t0) / 1000).toFixed(0)} s (${filhos} filhos) → ${saida}`);
}
