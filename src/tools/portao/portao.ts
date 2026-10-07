// claude---(infra-agentes)
// npm run portao: o que dá para checar por script, verde ou vermelho, antes de todo merge. claude---(testes-camadas) Em camadas:
//   --rapido (L0, o comando dos agentes, alvo ≤ 3 min): tsc + tests/arquitetura + a fumaça fixa (camadas.ts: as invariantes de energia e os donos dos 3 bugs de
//     física da semana, de tests/sim, e 2 replays curtos) + os testes que o diff contra o master toca (vitest --changed; no máximo 20 arquivos, senão só a
//     fumaça: --todos-tocados roda todos), sem pesados e sem vazão. O tests/sim e os replays inteiros são do L1. Verde que deixou testes para o L1 diz
//     '(parcial: ...)' na última linha.
//   (sem opção, L1, antes de todo merge, rodado pelo maestro no checkout principal): tsc + o vitest comum inteiro (fronteiras, portões analíticos, tests/sim,
//     replays = hash de determinismo) + a camada pesada (*.pesado.test.ts, vite.pesados.config.ts) SÓ se o gatilho pedir (gatilho.ts: o diff toca algo de que
//     ela depende, em particular qualquer arquivo do fecho de imports dos pesados (fecho.ts); glb em desacordo; diff incalculável) + vazão ≥ PISO_TICKS_POR_S
//     (só avisa; reprova com --vazao-estrita).
//   --tudo (L1 + L2): o comum e os pesados, sempre. O app:pacote roda os pesados por conta própria (electron/comandos.mjs).
//   --explicar: só imprime a decisão do gatilho (por que os pesados rodariam ou pulariam e o estado dos assets); não roda tsc nem teste, não grava nada.
//   --workers N: vitest --maxWorkers=N (o normal e o --tudo, que têm todos os slots de teste, rodam com 4 por padrão; o --rapido, com o 2 do vite.config.ts).
//   --base <ref>: o diff é contra <ref> (padrão: o merge-base com o master).
// Os pesados rodam com PORTAO_EXIGE_ASSETS=1 (recurso exigido que falta falha em vez de pular) e precisam de public/modelos: numa worktree sem a pasta o portão
// avisa 'sem public/modelos: os pesados exigem o checkout principal' (e, se o gatilho mandou rodá-los, marca a etapa como falha, sem gastar a máquina).
// Imprime por que rodou ou pulou os pesados e grava .portao/ultimo.json (carimbo, modo, pesados, etapas e a RAM livre mínima da rodada, ramMinMB).
// Saída ≠ 0 se algo falhou.
// Mudança sem commit: roda, mas o resultado avisa que não vale como evidência daquele commit.
// claude---(portao-parecer) O L1 e o --tudo reprovam (etapa 'parecer') se um commit que mexe em teste desde a marca do último portão verde
// (.portao/verde.json) não tem linha de OK num critica-*.md (parecer.ts; PORTAO_PARECERES troca a pasta). Sem marca, reprova (falha fechado):
//   --marcar <hash>: o maestro grava a base uma vez (ancestral do HEAD) e sai.

import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { carimbar, rotulo } from '../carimbo/carimbo.ts';
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { amostrarRam } from '../fila/ram-min.ts'; // claude---(slot-teste)
import { RAM_MIN_MB, pegarOuSair, workersDoModo } from '../fila/slot.ts'; // claude---(slot-teste)
import { ARQUIVO_REPLAYS, FUMACA_REPLAYS, FUMACA_SIM, escolherTocados, veredito } from './camadas.ts';
import { arquivosDoDiff, baseDoMaster, glbEmDesacordo, gravarRegistro, lerRegistro, situacaoAssets } from './diff.ts';
import { fechoDosPesados } from './fecho.ts';
import { PASTA_PARECERES, conferirPareceres, gravarMarca } from './parecer.ts'; // claude---(portao-parecer)
import { SEM_PUBLIC, decidirPesados, pesadosBloqueados, relatorioDoGatilho } from './gatilho.ts';
import { medirVazao, PISO_TICKS_POR_S } from './vazao.ts';

interface Etapa { nome: string; ok: boolean; detalhe: string; segundos: number }

const args = process.argv.slice(2);
const opcao = (n: string): string | undefined => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const rapido = args.includes('--rapido'), tudo = args.includes('--tudo'), explicar = args.includes('--explicar');
if (rapido && tudo) throw new Error('--rapido e --tudo não combinam');
const base = opcao('base');
const modo = rapido ? 'rapido' : tudo ? 'tudo' : 'normal';
// claude---(slot-teste) quem tem todos os slots (o normal e o --tudo) roda com 4 workers, a menos que --workers diga outro; o --rapido fica com o padrão (2)
const nWorkers = opcao('workers') ?? workersDoModo(modo);
const workers = nWorkers ? [`--maxWorkers=${nWorkers}`] : [];

const cwd = process.cwd();
const VITEST = 'node_modules/vitest/vitest.mjs';

/** A decisão do gatilho dos pesados e o estado dos assets (sem rodar nada): a mesma para o portão e para o --explicar. */
function decisao(): { d: ReturnType<typeof decidirPesados>; s: ReturnType<typeof situacaoAssets>; diff: string } {
  const registro = lerRegistro(cwd);
  const ref = base ?? baseDoMaster(cwd);
  const arquivos = arquivosDoDiff(cwd, ref, registro?.commit);
  const d = decidirPesados({ arquivos, glbEmDesacordo: glbEmDesacordo(cwd, registro), tudo, fecho: fechoDosPesados(cwd) });
  return { d, s: situacaoAssets(cwd), diff: arquivos === null ? 'diff incalculável' : `diff contra ${ref?.slice(0, 7)}: ${arquivos.length} arquivo(s)` };
}
const imprimir = (linhas: string[]): void => console.log(linhas.map((l) => `  ${l}`).join('\n'));

// claude---(portao-parecer) --marcar <hash>: o maestro grava a base da conferência dos pareceres (uma vez; tem de ser ancestral do HEAD) e sai
const marcar = opcao('marcar');
if (marcar !== undefined) {
  const m = gravarMarca(cwd, marcar);
  console.log(`marca do portão gravada: ${m.commit} (${m.quando}); a etapa 'parecer' confere os commits a partir dela`);
  process.exit(0);
}

if (explicar) {
  const { d, s, diff } = decisao();
  console.log(`gatilho dos pesados (${diff}${tudo ? ', --tudo' : ''}):`);
  imprimir(relatorioDoGatilho(d, s));
  process.exit(0);
}

// claude---(slot-teste) a trava de slot: o --rapido pega 1 slot; o normal e o --tudo, todos e o cadeado da medição (a pausa geral).
// Só o --explicar, que não roda nada, não pega (ele saiu acima). A RAM livre mínima da rodada vai para o ultimo.json (calibra o piso da trava).
await pegarOuSair(modo, `portao ${modo}`);
mkdirSync('.portao', { recursive: true });
const ram = amostrarRam('.portao/ram-amostra.txt');

const c = carimbar();
const etapas: Etapa[] = [];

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
let pesados: { roda: boolean; motivos: readonly string[]; bloqueada: boolean } | null = null;
let parcial: string | null = null; // o que o L0 deixou para o L1

if (rapido) {
  const listados = testesTocados(base ?? baseDoMaster(cwd));
  const { rodar: tocados, aviso, parcial: deixou } = escolherTocados(listados, args.includes('--todos-tocados'));
  parcial = deixou;
  console.log(`  rápido: fumaça fixa + ${tocados.length} arquivo(s) de teste tocados pelo diff (${listados?.length ?? '?'} listados)`);
  if (aviso) console.log(`  aviso: ${aviso}`);
  // os replays curtos vão na mesma chamada (uma partida só do vitest): REPLAYS_SO estreita o replays.test.ts, salvo se o diff o toca (aí rodam todos)
  const replaysInteiros = tocados.includes(ARQUIVO_REPLAYS);
  const env = replaysInteiros ? undefined : { ...process.env, REPLAYS_SO: FUMACA_REPLAYS.join(',') };
  rodar('rapido', VITEST, ['run', ...new Set(['tests/arquitetura', ...FUMACA_SIM, ARQUIVO_REPLAYS, ...tocados]), ...workers], env);
} else {
  // claude---(portao-parecer) regra do dono: commit que muda tests/ desde o último portão verde precisa de parecer de crítico citando o hash
  const t0 = performance.now(), p = conferirPareceres(cwd, process.env.PORTAO_PARECERES ?? PASTA_PARECERES);
  etapas.push({ nome: 'parecer', ok: p.ok, detalhe: p.detalhe, segundos: (performance.now() - t0) / 1000 });
  // claude---(slot-teste) o portão exige o que o pacote exige também no vitest comum (o ds3-sons lê public/sfx/manifesto.json): a falta falha
  rodar('vitest', VITEST, ['run', ...workers], { ...process.env, PORTAO_EXIGE_ASSETS: '1' });
  const { d, s, diff } = decisao();
  const bloqueada = pesadosBloqueados(d, s);
  pesados = { roda: d.roda, motivos: d.motivos, bloqueada };
  console.log(`  gatilho dos pesados (${diff}):`);
  imprimir(relatorioDoGatilho(d, s));
  if (bloqueada) etapas.push({ nome: 'pesados', ok: false, detalhe: `${SEM_PUBLIC}; o gatilho mandou rodá-los, rode o portão no principal`, segundos: 0 });
  else if (d.roda) {
    // PORTAO_EXIGE_ASSETS=1: nos pesados, recurso exigido que falta (acervo, glb de bey) falha em vez de pular (tests/pipeline/exige-assets.ts)
    const exige = { ...process.env, PORTAO_EXIGE_ASSETS: '1' };
    if (rodar('pesados', VITEST, ['run', '-c', 'vite.pesados.config.ts', ...workers], exige)) gravarRegistro(cwd, c);
  }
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

const ramMinMB = ram.parar(); // claude---(slot-teste)
const ok = etapas.every((e) => e.ok);
console.log(`\n${veredito(modo, ok, parcial)} · ${rotulo(c)} · ramo ${c.ramo} · ${c.quando}`);
for (const e of etapas) console.log(`  ${e.ok ? 'ok   ' : 'FALHA'} ${e.nome.padEnd(7)} ${e.segundos.toFixed(0).padStart(4)} s  ${e.detalhe}`);
if (c.sujo) console.log('  AVISO: há mudança sem commit; o resultado não vale como evidência do commit');
console.log(`  RAM livre mínima na rodada: ${ramMinMB === null ? '?' : ramMinMB} MB (piso da trava: ${RAM_MIN_MB} MB)`);
// claude---(portao-parecer) a marca do último portão verde (L1 ou --tudo, commit limpo): o próximo confere os pareceres a partir dela
if (ok && !rapido && !c.sujo) gravarMarca(cwd, c.commit);
writeFileSync('.portao/ultimo.json', JSON.stringify({ carimbo: c, modo, ok, parcial, pesados, etapas, ramMinMB }, null, 2));
process.exit(ok ? 0 : 1);
