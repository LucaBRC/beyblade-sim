// claude---(infra-agentes)
// npm run portao: o que dá para checar por script, verde ou vermelho, antes de todo merge.
//   1. tsc estrito  2. vitest (fronteiras, portões analíticos, replays = hash de determinismo)  2b. vitest pesado (*.pesado.test.ts, L2)
//   3. vazão ≥ PISO_TICKS_POR_S (só avisa; reprova com --vazao-estrita)
// Grava .portao/ultimo.json com o carimbo do commit. Saída ≠ 0 se algo falhou.
// Mudança sem commit: roda, mas o resultado avisa que não vale como evidência daquele commit.

import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { carimbar, rotulo } from '../carimbo/carimbo.ts';
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { medirVazao, PISO_TICKS_POR_S } from './vazao.ts';

interface Etapa { nome: string; ok: boolean; detalhe: string; segundos: number }

const c = carimbar();
const etapas: Etapa[] = [];

function rodar(nome: string, bin: string, args: string[]): void {
  const t0 = performance.now();
  const r = spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const saida = `${r.stdout ?? ''}${r.stderr ?? ''}`;
  const resumo = saida.split('\n').filter((l) => /Tests |Test Files|error TS|FAIL/.test(l)).slice(0, 12).join(' | ').trim();
  etapas.push({ nome, ok: r.status === 0, detalhe: resumo || (r.status === 0 ? 'ok' : saida.slice(-600)), segundos: (performance.now() - t0) / 1000 });
}

rodar('tsc', 'node_modules/typescript/bin/tsc', ['--noEmit']);
rodar('vitest', 'node_modules/vitest/vitest.mjs', ['run']);
// claude---(testes-camadas) L2: os *.pesado.test.ts (o vitest comum não os roda). Até o gatilho por diff (passo 5), o portão roda sempre os dois
rodar('pesados', 'node_modules/vitest/vitest.mjs', ['run', '-c', 'vite.pesados.config.ts']);

// A vazão cai pela metade com a máquina carregada, mesmo em tempo de CPU (núcleos lógicos divididos, clock).
// Por isso, no portão ela só avisa; com --vazao-estrita (o medidor, pela fila, com a máquina parada) ela reprova.
const estrita = process.argv.includes('--vazao-estrita');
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

const ok = etapas.every((e) => e.ok);
console.log(`\nportão ${ok ? 'VERDE' : 'VERMELHO'} · ${rotulo(c)} · ramo ${c.ramo} · ${c.quando}`);
for (const e of etapas) console.log(`  ${e.ok ? 'ok   ' : 'FALHA'} ${e.nome.padEnd(7)} ${e.segundos.toFixed(0).padStart(4)} s  ${e.detalhe}`);
if (c.sujo) console.log('  AVISO: há mudança sem commit; o resultado não vale como evidência do commit');
mkdirSync('.portao', { recursive: true });
writeFileSync('.portao/ultimo.json', JSON.stringify({ carimbo: c, ok, etapas }, null, 2));
process.exit(ok ? 0 : 1);
