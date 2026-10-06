// claude---(confrontos)
// Tabela de confrontos para balanceamento: todos os beys de data/ em duelos no BB-10, nos presets Arcade e Realista, N sementes
// por par (lados alternados), em processos-filho (um por núcleo). Grava docs/medidas/confrontos-<data>.json e .md.
//   npm run medir -- confrontos -- --escopo referencia --sementes 6        (todos × 6 de referência)
//   npm run medir -- confrontos -- --escopo todos --sementes 4 --preset arcade
// Opções: --escopo referencia|todos · --sementes N · --preset arcade|realista|todos · --filhos N (padrão: núcleos) · --saida prefixo
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import type { Linha } from './trabalhador.ts';
import { resumir } from './resumo.ts';

const args = process.argv.slice(2);
const opcao = (nome: string, padrao: string): string => { const i = args.indexOf(`--${nome}`); return i >= 0 ? args[i + 1]! : padrao; };
const escopo = opcao('escopo', 'referencia'), sementes = Number(opcao('sementes', '6')), preset = opcao('preset', 'todos');
const filhos = Number(opcao('filhos', String(availableParallelism())));
const data = new Date().toISOString().slice(0, 10);
const prefixo = opcao('saida', `docs/medidas/confrontos-${data}`);
const carimbo = carimbar(), t0 = performance.now();

const roda = (k: number): Promise<Linha[]> => new Promise((ok, erro) => {
  const f = spawn(
    process.execPath, [new URL('./trabalhador.ts', import.meta.url).pathname, String(k), String(filhos), String(sementes), preset, escopo],
    { stdio: ['ignore', 'pipe', 'inherit'] }
  );
  const pedacos: Buffer[] = [];
  f.stdout.on('data', (p: Buffer) => pedacos.push(p));
  f.on('close', (c) => (c === 0 ? ok(JSON.parse(Buffer.concat(pedacos).toString()) as Linha[]) : erro(new Error(`filho ${k} saiu com ${c}`))));
});
const linhas = (await Promise.all(Array.from({ length: filhos }, (_, k) => roda(k)))).flat();
linhas.sort((x, y) => x.preset.localeCompare(y.preset) || x.a.localeCompare(y.a) || x.b.localeCompare(y.b));
const segundos = (performance.now() - t0) / 1000;
writeFileSync(`${prefixo}.json`, JSON.stringify({ carimbo, escopo, sementes, preset, filhos, segundos, linhas }, null, 1));
writeFileSync(
  `${prefixo}.md`,
  resumir(
    linhas,
    `${rotulo(carimbo)} · escopo ${escopo} · ${sementes} sementes por par · ${linhas.length} linhas · ${segundos.toFixed(0)} s de relógio com ${filhos} filhos`
  )
);
console.log(`[${rotulo(carimbo)}] ${linhas.length} linhas em ${segundos.toFixed(0)} s → ${prefixo}.json e .md`);
