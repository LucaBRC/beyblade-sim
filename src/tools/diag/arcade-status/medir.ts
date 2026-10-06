// claude---(arcade-status)
// Medida leve dos status do modo Arcade: um modelo (arcade.status.modelo) no subconjunto de duelos, em processos-filho (um por núcleo).
// Grava o JSON de contagens (a soma de várias chamadas entra no comparar.ts). Cada chamada fica abaixo de 600 s (regra 8).
// node src/tools/diag/arcade-status/medir.ts --modelo 1 --sementes 4 [--primeira 1] [--tuning arcade.dano.escalaDano=2000] --saida
// docs/medidas/arcade-status/m1
// Opções: --neutro def1|atk1|todos (DEF, ATK ou ATK = DEF = STA = 1 em todos, pelo ajuste do dono) · --modelo 0|1|2 · --sementes N (par: lados alternados) ·
// --primeira S (a 1ª semente; 1 por padrão) · --tuning k=v,k=v · --filhos N · --saida prefixo
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname } from 'node:path';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import type { Linha } from './trabalhador.ts';

const args = process.argv.slice(2);
const opcao = (nome: string, padrao: string): string => { const i = args.indexOf(`--${nome}`); return i >= 0 ? args[i + 1]! : padrao; };
const neutro = opcao('neutro', '-'), modelo = opcao('modelo', '0'), sementes = opcao('sementes', '4'), primeira = opcao('primeira', '1'),
extras = opcao('tuning', '-');
const filhos = Number(opcao('filhos', String(availableParallelism()))), prefixo = opcao('saida', `docs/medidas/arcade-status/m${modelo}`);
const carimbo = carimbar(), t0 = performance.now();
const roda = (k: number): Promise<Linha[]> => new Promise((ok, erro) => {
  const f = spawn(
    process.execPath, [new URL('./trabalhador.ts', import.meta.url).pathname, String(k), String(filhos), sementes, modelo, extras, primeira, neutro],
    { stdio: ['ignore', 'pipe', 'inherit'] }
  );
  const pedacos: Buffer[] = [];
  f.stdout.on('data', (p: Buffer) => pedacos.push(p));
  f.on('close', (c) => (c === 0 ? ok(JSON.parse(Buffer.concat(pedacos).toString()) as Linha[]) : erro(new Error(`filho ${k} saiu com ${c}`))));
});
const linhas = (await Promise.all(Array.from({ length: filhos }, (_, k) => roda(k)))).flat().sort((x, y) => x.a.localeCompare(y.a) || x.b.localeCompare(y.b));
const segundos = (performance.now() - t0) / 1000;
mkdirSync(dirname(prefixo), { recursive: true });
writeFileSync(
  `${prefixo}.json`,
  JSON.stringify({ carimbo, modelo: Number(modelo), tuning: extras, neutro, sementes: Number(sementes), primeira: Number(primeira), filhos, segundos, linhas })
);
console.log(
  `[${rotulo(carimbo)}] modelo ${modelo}${
    extras === '-' ? '' : ` (${extras})`
  }${
    neutro === '-' ? '' : ` [${neutro}]`
  }: ${linhas.length} pares × ${sementes} sementes em ${segundos.toFixed(0)} s de relógio com ${filhos} filhos → ${prefixo}.json`
);
