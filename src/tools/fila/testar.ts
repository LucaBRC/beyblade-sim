// claude---(slot-teste)
// npm run testar -- <arquivos de teste> [opções do vitest]: tsc + vitest --maxWorkers=2 nos arquivos dados, pegando 1 slot de teste
// (slot.ts: no máximo 2 por vez na máquina, com RAM livre ≥ 3000 MB e teto de espera de 30 min). É o comando do agente para provar o que mexeu;
// `npx vitest` e `npx tsc` direto passam por fora da trava e estão proibidos (docs/agentes/LEIA-ME.md). Arquivo *.pesado.test.ts roda pela
// configuração pesada (vite.pesados.config.ts), sem o agente precisar saber. O portão inteiro e o npm test são do Claude principal.
// Saída 0 só se o tsc e o vitest passaram; 3 se o teto de espera venceu (nada rodou).

import { spawnSync } from 'node:child_process';
import { pegarOuSair } from './slot.ts';

const entrada = process.argv.slice(2);
const ehOpcaoDeWorkers = (a: string): boolean => /^--(maxWorkers|max-workers|minWorkers|min-workers)(=|$)/.test(a);
const arquivos = entrada.filter((a) => !a.startsWith('-'));
if (arquivos.length === 0) {
  console.error(
    'uso: npm run testar -- <arquivo de teste> [outros arquivos] [--opção=valor do vitest]\n'
    + '(tsc + vitest --maxWorkers=2, pegando 1 slot de teste; opção só na forma --opção=valor: um valor solto vira "arquivo")'
  );
  process.exit(2);
}
const opcoes = entrada.filter((a) => a.startsWith('-') && !ehOpcaoDeWorkers(a));
if (entrada.some(ehOpcaoDeWorkers)) console.log('[testar] --maxWorkers fica em 2 (o padrão da máquina); a opção que você passou foi ignorada');

const pesados = arquivos.filter((a) => a.includes('.pesado.'));
const comuns = arquivos.filter((a) => !a.includes('.pesado.'));

await pegarOuSair('testar', `testar ${arquivos.join(' ')}`);

const VITEST = 'node_modules/vitest/vitest.mjs', DOIS = ['--maxWorkers=2'];
const rodar = (rotulo: string, bin: string, a: string[]): boolean => {
  console.log(`[testar] ${rotulo}`);
  return spawnSync(process.execPath, [bin, ...a], { stdio: 'inherit' }).status === 0;
};
const resultados = [
  rodar('tsc --noEmit', 'node_modules/typescript/bin/tsc', ['--noEmit']),
  ...(comuns.length ? [rodar(`vitest ${comuns.join(' ')}`, VITEST, ['run', ...comuns, ...opcoes, ...DOIS])] : []),
  ...(pesados.length ? [rodar(`vitest (pesados) ${pesados.join(' ')}`, VITEST, ['run', '-c', 'vite.pesados.config.ts', ...pesados, ...opcoes, ...DOIS])] : []),
];
console.log(`[testar] ${resultados.every(Boolean) ? 'VERDE' : 'VERMELHO'} (${resultados.filter(Boolean).length}/${resultados.length} etapas)`);
process.exit(resultados.every(Boolean) ? 0 : 1);
