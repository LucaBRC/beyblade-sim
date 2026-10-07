// claude---(atributos-v4)
// Medida A do Atributos v4 (spec rascunhos/relatorios/balanceamento-v4.md §5, passo 2): o choque por impacto nos 4 pares do diagnóstico, N sementes,
// T segundos, BB-10, Arcade, sem golpes. Grava docs/medidas/choque-v4/<nome>.json e .md (com o carimbo). Pela fila, numa janela local, com --filhos 4.
//   npm run medir -- diag:choque-v4 -- --nome v3 --sementes 6 --segundos 12 --filhos 4
//   npm run medir -- diag:choque-v4 -- --nome v4-f100 --sementes 6 --segundos 12 --fmax 100 --tuning arcade.atributos.modelo=2,arcade.v4.choque.fMax=100
//   npm run medir -- diag:choque-v4 -- --nome v4-f100-m3 --sementes 6 --segundos 12 --fmax 100 --tuning arcade.atributos.modelo=2,arcade.atributos.notaK=0
// O v4 só roda depois do passo 1b (a ligação do T1): chave fora de listarParametros é recusada, e o JSON grava `regrasV4` (se compilarArcade deu
// regras.v4); um JSON v4 com regrasV4 = false mediu o v3 e não vale.
// Opções: --nome · --sementes N · --segundos S · --fmax N (só a faixa linear da M1a no resumo) · --tuning chave=valor,... · --filhos N
//   · --ref <json> (claude---(atributos-v4) a mesma medida com a regra desligada: kE = kR = 0 para o T2; para o tombo, a do T3 desligado)
//   · --abertura (claude---(atributos-v4) a A2: as rodadas até o fim, os segundos no teto do duelo, 75 s; ring-out nos primeiros 2 s)
//   npm run medir -- diag:choque-v4 -- --nome a2 --sementes 16 --abertura --filhos 4 --tuning arcade.atributos.modelo=2
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { PADRAO_CHOQUE_V4 } from '../../../regras/arcade-v4-choque.ts';
import { resumir } from './resumo.ts';
import { lerTuning } from './segmentar.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { listarParametros } from '../../../content/parametros.ts';
import type { Impacto } from './trabalhador.ts';
import { TETO_S } from '../confrontos/duelo.ts';
import { linhasAberturaTombo } from './abertura-tombo.ts'; // claude---(atributos-v4) a A2 e a energia do tombo
import { linhasSeguranca, seguranca, type Rodada } from './seguranca.ts'; // claude---(atributos-v4) a segurança do piso (§3.1b)

const args = process.argv.slice(2);
const opcao = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
// claude---(atributos-v4) --abertura: a rodada até o fim (o teto do duelo), para a A2
const nome = opcao('nome', 'choque-v4'), sementes = opcao('sementes', '6'), sobre = opcao('tuning', '');
const segundos = opcao('segundos', args.includes('--abertura') ? String(TETO_S) : '12');
// claude---(atributos-v4) a guarda do revisor: chave sem efeito não passa calada; e o registro de que o v4 de fato ligou
const dados = await carregarDadosNode();
const tuning = { ...dados.tuning, ...lerTuning(sobre, listarParametros(dados).map((p) => p.chave)) };
const regrasV4 = 'v4' in compilarArcade({ ...dados, tuning }).regras;
const fMax = Number(opcao('fmax', String(PADRAO_CHOQUE_V4.fMax)));
const filhos = Math.max(1, Math.min(Number(opcao('filhos', String(availableParallelism()))), 4 * Number(sementes)));
const carimbo = carimbar(), t0 = performance.now();
type Saida = { impactos: Impacto[]; rodadas: Rodada[]; rssMB: number };
const roda = (k: number): Promise<Saida> => new Promise((ok, erro) => {
  const f = spawn(
    process.execPath, [fileURLToPath(new URL('./trabalhador.ts', import.meta.url)), String(k), String(filhos), sementes, segundos, sobre],
    { stdio: ['ignore', 'pipe', 'inherit'] }
  );
  const p: Buffer[] = [];
  f.stdout.on('data', (b: Buffer) => p.push(b));
  f.on('close', (c) => (c === 0 ? ok(JSON.parse(Buffer.concat(p).toString()) as Saida) : erro(new Error(`filho ${k} saiu com ${c}`))));
});
const saidas = await Promise.all(Array.from({ length: filhos }, (_, k) => roda(k)));
const rodadas = saidas.flatMap((s) => s.rodadas); // claude---(atributos-v4)
const impactos = saidas.flatMap((s) => s.impactos), rssMB = Math.max(...saidas.map((s) => s.rssMB)); // o pico do filho mais pesado
const seg = (performance.now() - t0) / 1000;
mkdirSync('docs/medidas/choque-v4', { recursive: true });
const base = `docs/medidas/choque-v4/${nome}`;
const titulo = `${nome} — ${rotulo(carimbo)} · ${sementes} sementes × ${segundos} s · tuning "${sobre || 'padrão'}" · regras.v4 ${regrasV4 ? 'sim' : 'não'}`
  + ` · ${seg.toFixed(0)} s de relógio com ${filhos} filhos (pico ${rssMB.toFixed(0)} MB por filho)`;
writeFileSync(`${base}.json`, JSON.stringify({ carimbo, sementes, segundos, sobre, regrasV4, fMax, segundosRelogio: seg, filhos, rssMB, impactos, rodadas }));
// claude---(atributos-v4) a M3 só vale com ATK = DEF = STA (notaK = 0); senão sai rotulada
const seguro = linhasSeguranca(seguranca(rodadas, impactos)).join('\n'); // claude---(atributos-v4)
const arqRef = opcao('ref', ''), ref = arqRef ? (JSON.parse(readFileSync(arqRef, 'utf8')) as { impactos: Impacto[] }).impactos : undefined;
writeFileSync(`${base}.md`, resumir(impactos, titulo, { ...PADRAO_CHOQUE_V4, fMax }, tuning['arcade.atributos.notaK'] === 0, ref) + '\n' + seguro
  + '\n' + linhasAberturaTombo(rodadas, impactos, ref).join('\n'));
console.log(`[${rotulo(carimbo)}] ${impactos.length} impactos em ${seg.toFixed(0)} s → ${base}.md`);
