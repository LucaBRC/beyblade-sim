// claude---(infra-agentes)
// npm run portao: o que dá para checar por script, verde ou vermelho, antes de todo merge. claude---(testes-camadas) Em camadas:
//   --rapido (L0, o comando dos agentes): tsc + tests/arquitetura + tests/sim + os testes que o diff contra o master toca (vitest --changed),
//     sem pesados e sem vazão.
//   (sem opção, L1, antes de todo merge): tsc + o vitest comum inteiro (fronteiras, portões analíticos, replays = hash de determinismo) + a camada pesada
//     (*.pesado.test.ts, vite.pesados.config.ts) SÓ se o gatilho pedir (gatilho.ts: o diff toca algo de que ela depende, glb em desacordo, diff incalculável)
//     + vazão ≥ PISO_TICKS_POR_S (só avisa; reprova com --vazao-estrita).
//   --tudo (L1 + L2): o comum e os pesados, sempre. O app:pacote roda os pesados por conta própria (electron/comandos.mjs).
//   --workers N: vitest --maxWorkers=N (quando outros agentes testam junto). --base <ref>: o diff é contra <ref> (padrão: o merge-base com o master).
// Imprime por que rodou ou pulou os pesados e grava .portao/ultimo.json (carimbo, modo, pesados e etapas). Saída ≠ 0 se algo falhou.
// Mudança sem commit: roda, mas o resultado avisa que não vale como evidência daquele commit.

import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { carimbar, rotulo } from '../carimbo/carimbo.ts';
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { arquivosDoDiff, baseDoMaster, glbEmDesacordo, gravarRegistro, lerRegistro } from './diff.ts';
import { decidirPesados } from './gatilho.ts';
import { medirVazao, PISO_TICKS_POR_S } from './vazao.ts';

interface Etapa { nome: string; ok: boolean; detalhe: string; segundos: number }

const args = process.argv.slice(2);
const opcao = (n: string): string | undefined => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const rapido = args.includes('--rapido'), tudo = args.includes('--tudo');
if (rapido && tudo) throw new Error('--rapido e --tudo não combinam');
const workers = opcao('workers') ? [`--maxWorkers=${opcao('workers')}`] : [];
const base = opcao('base');
const modo = rapido ? 'rapido' : tudo ? 'tudo' : 'normal';

const cwd = process.cwd();
const c = carimbar();
const etapas: Etapa[] = [];
const VITEST = 'node_modules/vitest/vitest.mjs';

function rodar(nome: string, bin: string, a: string[], env?: NodeJS.ProcessEnv): boolean {
  const t0 = performance.now();
  const r = spawnSync(process.execPath, [bin, ...a], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env });
  const saida = `${r.stdout ?? ''}${r.stderr ?? ''}`;
  const resumo = saida.split('\n').filter((l) => /Tests |Test Files|error TS|FAIL/.test(l)).slice(0, 12).join(' | ').trim();
  etapas.push({ nome, ok: r.status === 0, detalhe: resumo || (r.status === 0 ? 'ok' : saida.slice(-600)), segundos: (performance.now() - t0) / 1000 });
  return r.status === 0;
}

/** Os arquivos de teste (não pesados) que o diff toca: `vitest list --changed <base>`. null = não deu. */
function testesTocados(base: string | null): string[] | null {
  if (base === null) return null;
  const r = spawnSync(process.execPath, [VITEST, 'list', '--filesOnly', `--changed=${base}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) return null;
  return r.stdout.split('\n').map((l) => l.trim().replace(/\\/g, '/')).filter((l) => /^tests\/.*\.test\.ts$/.test(l) && !l.includes('.pesado.'));
}

rodar('tsc', 'node_modules/typescript/bin/tsc', ['--noEmit']);
let pesados: { roda: boolean; motivos: readonly string[] } | null = null;

if (rapido) {
  const tocados = testesTocados(base ?? baseDoMaster(cwd));
  if (tocados === null) console.log('  aviso: não deu para listar os testes que o diff toca; rodo só arquitetura e sim');
  else console.log(`  rápido: ${tocados.length} arquivo(s) de teste tocados pelo diff contra o master (config/package.json mudado = o vitest pega todos)`);
  rodar('rapido', VITEST, ['run', 'tests/arquitetura', 'tests/sim', ...(tocados ?? []), ...workers]);
} else {
  rodar('vitest', VITEST, ['run', ...workers]);
  const registro = lerRegistro(cwd);
  pesados = decidirPesados({ arquivos: arquivosDoDiff(cwd, base ?? baseDoMaster(cwd), registro?.commit), glbEmDesacordo: glbEmDesacordo(cwd, registro), tudo });
  console.log(`  pesados: ${pesados.roda ? 'RODAM' : 'pulados'}\n${pesados.motivos.map((m) => `    - ${m}`).join('\n')}`);
  // PORTAO_EXIGE_ASSETS=1: nos pesados, recurso que falta (acervo, public/modelos) falha em vez de pular (tests/pipeline/exige-assets.ts)
  const exige = { ...process.env, PORTAO_EXIGE_ASSETS: '1' };
  if (pesados.roda && rodar('pesados', VITEST, ['run', '-c', 'vite.pesados.config.ts', ...workers], exige)) gravarRegistro(cwd, c);
}

if (!rapido) {
  // A vazão cai pela metade com a máquina carregada, mesmo em tempo de CPU (núcleos lógicos divididos, clock).
  // Por isso, no portão, ela só avisa; com --vazao-estrita (o medidor, pela fila, com a máquina parada) ela reprova.
  const estrita = args.includes('--vazao-estrita');
  const t0 = performance.now();
  const dados = await carregarDadosNode();
  const v = medirVazao(dados);
  const vazaoOk = v.ticksPorS >= PISO_TICKS_POR_S;
  if (!vazaoOk && !estrita) console.log(
    `  aviso: vazão abaixo do piso (${
      Math.round(v.ticksPorS)
    } ticks/s); com a máquina carregada isso é esperado. Para valer: npm run medir -- portao -- --vazao-estrita`
  );
  etapas.push({
    nome: 'vazao', ok: vazaoOk || !estrita,
    detalhe: `${Math.round(v.ticksPorS)} ticks/s de CPU (${v.ticks} ticks, ${v.segundosCpu.toFixed(1)} s de CPU, ${
      v.segundosRelogio.toFixed(1)
    } s de relógio; piso ${PISO_TICKS_POR_S})`,
    segundos: (performance.now() - t0) / 1000,
  });
}

const ok = etapas.every((e) => e.ok);
console.log(`\nportão ${modo} ${ok ? 'VERDE' : 'VERMELHO'} · ${rotulo(c)} · ramo ${c.ramo} · ${c.quando}`);
for (const e of etapas) console.log(`  ${e.ok ? 'ok   ' : 'FALHA'} ${e.nome.padEnd(7)} ${e.segundos.toFixed(0).padStart(4)} s  ${e.detalhe}`);
if (c.sujo) console.log('  AVISO: há mudança sem commit; o resultado não vale como evidência do commit');
mkdirSync('.portao', { recursive: true });
writeFileSync('.portao/ultimo.json', JSON.stringify({ carimbo: c, modo, ok, pesados, etapas }, null, 2));
process.exit(ok ? 0 : 1);
