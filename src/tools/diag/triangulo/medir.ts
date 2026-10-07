// claude---(triangulo-tipos)
// Medida do triângulo dos tipos (ataque > stamina > defesa > ataque): 8 beys por tipo (elenco.ts), N sementes, lados alternados, Arcade
// padrão no BB-10. Grava docs/medidas/triangulo/<nome>.json e .md. Pesada: pela fila.
//   npm run medir -- diag:triangulo -- --nome antes --sementes 6
//   npm run medir -- diag:triangulo -- --nome depois --sementes 6 --tuning arcade.triangulo.ligado=1
// Opções: --passo 2 (só 4 beys por tipo, medida reduzida) · --nome · --sementes N · --equilibrio 1 (só informativo) · --tuning chave=valor,... · --filhos N
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { resumir } from './resumo.ts';
import { linhaTeto } from '../choque-v4/abertura-tombo.ts'; // claude---(atributos-v4)
import type { Duelo } from './trabalhador.ts';
// claude---(atributos-v4) a guarda do --tuning antes de abrir os filhos e o registro de que o v4 ligou (regrasV4 no JSON)
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { listarParametros } from '../../../content/parametros.ts';
import { lerTuning } from '../choque-v4/segmentar.ts';

const args = process.argv.slice(2);
const opcao = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const nome = opcao('nome', 'triangulo'), sementes = opcao('sementes', '6'), eq = opcao('equilibrio', '0'), sobre = opcao('tuning', ''),
passo = opcao('passo', '1');
const filhos = Number(opcao('filhos', String(availableParallelism())));
const dados = await carregarDadosNode(); // claude---(atributos-v4)
const regrasV4 = 'v4' in compilarArcade({ ...dados, tuning: { ...dados.tuning, ...lerTuning(sobre, listarParametros(dados).map((p) => p.chave)) } }).regras;
const carimbo = carimbar(), t0 = performance.now();
const roda = (k: number): Promise<Duelo[]> => new Promise((ok, erro) => {
  const f = spawn(
    // claude---(atributos-v4) fileURLToPath: o .pathname dava /D:/... no Windows
    process.execPath, [fileURLToPath(new URL('./trabalhador.ts', import.meta.url)), String(k), String(filhos), sementes, eq, sobre, passo],
    { stdio: ['ignore', 'pipe', 'inherit'] }
  );
  const p: Buffer[] = [];
  f.stdout.on('data', (b: Buffer) => p.push(b));
  f.on('close', (c) => (c === 0 ? ok(JSON.parse(Buffer.concat(p).toString()) as Duelo[]) : erro(new Error(`filho ${k} saiu com ${c}`))));
});
const duelos = (await Promise.all(Array.from({ length: filhos }, (_, k) => roda(k)))).flat();
const seg = (performance.now() - t0) / 1000;
mkdirSync('docs/medidas/triangulo', { recursive: true });
const base = `docs/medidas/triangulo/${nome}`;
const titulo = `${nome} — ${rotulo(carimbo)} · ${sementes} sementes · tuning "${
  sobre || 'padrão'
}" · regras.v4 ${regrasV4 ? 'sim' : 'não'} · passo ${passo} · ${seg.toFixed(0)} s de relógio com ${filhos} filhos`;
writeFileSync(`${base}.json`, JSON.stringify({ carimbo, sementes, sobre, regrasV4, segundos: seg, filhos, duelos }));
// claude---(atributos-v4) a fração dos impactos com o g do T3 no teto (Crivo: ≤ 5% na B final)
const imp = duelos.reduce((x, d) => x + (d.impactos ?? 0), 0), teto = duelos.reduce((x, d) => x + (d.noTeto ?? 0), 0);
writeFileSync(`${base}.md`, resumir(duelos, titulo) + `

g do T3 no teto (o cru acima do gMax, no 1º tick do impacto): **${linhaTeto(teto, imp)}** (régua ≤ 5%)
`);
console.log(`[${rotulo(carimbo)}] ${duelos.length} duelos em ${seg.toFixed(0)} s → ${base}.md`);
