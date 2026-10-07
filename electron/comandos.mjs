// claude---(electron)
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { prepararAmbiente, executar, SAIDA } from './ambiente.mjs';
import { conferir } from './recursos.mjs';

prepararAmbiente();
const acao = process.argv[2];
if (!['build', 'app', 'pacote'].includes(acao)) throw new Error('Use build, app ou pacote.');
// claude---(slot-teste) o pacote pega todos os slots de teste e o cadeado da medição (a pausa geral automática), e os solta ao sair
const slot = acao === 'pacote' ? await import('../src/tools/fila/slot.ts') : null;
if (slot) await slot.pegarOuSair('pacote', 'app:pacote');
await conferir('public');
executar(process.execPath, ['node_modules/typescript/bin/tsc', '--noEmit']);
// claude---(testes-camadas) o pacote exige a camada pesada verde (pipeline, glb, acervo, batalha longa): o portão normal só a roda quando o gatilho pede.
// PORTAO_EXIGE_ASSETS=1: glb ou acervo que falta falha em vez de pular (a segunda trava, depois do 'Recurso obrigatório ausente' do conferir)
if (slot) {
  const exige = { ...process.env, PORTAO_EXIGE_ASSETS: '1' };
  // claude---(slot-teste) com todos os slots na mão (a exclusividade) o pacote roda os pesados com 4 workers, não com os 2 do vite.pesados.config.ts
  const vitest = ['node_modules/vitest/vitest.mjs', 'run', '-c', 'vite.pesados.config.ts', `--maxWorkers=${slot.WORKERS_COM_TODOS}`];
  executar(process.execPath, vitest, 1_800_000, exige);
}
executar(process.execPath, ['node_modules/vite/bin/vite.js', 'build']);
// A batalha pode abrir replays por fetch, além dos JSON embutidos na página de determinismo.
mkdirSync('dist/tests', { recursive: true });
cpSync('tests/replays', 'dist/tests/replays', { recursive: true, filter: (p) => !p.endsWith('.ts') });
await conferir('dist');
if (acao === 'pacote') {
  executar(process.execPath, ['node_modules/electron-builder/cli.js', '--config', 'electron/builder.cjs', '--win', '--publish', 'never']);
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
  // Atalho por duplo clique que mantém a extração do portátil fora do C:.
  writeFileSync(`${SAIDA}/Abrir-Beyblade.cmd`, ['@echo off', 'rem claude---(electron)',
    'set "TEMP=D:\\beyblade\\cache\\temp"', 'set "TMP=%TEMP%"', 'if not exist "%TEMP%" mkdir "%TEMP%"',
    `"%~dp0win-unpacked\\Beyblade Simulador.exe" %*`, ''].join('\r\n'));
} else if (acao === 'app') {
  // Desenvolvimento offline: refaz o build e habilita DevTools, sem servidor/HMR.
  const binario = createRequire(import.meta.url)('electron');
  delete process.env.ELECTRON_RUN_AS_NODE;
  executar(binario, ['.', '--desenvolvimento', ...process.argv.slice(3)], process.argv.includes('--prova') ? 360_000 : 0);
}
