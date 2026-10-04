// claude---(electron)
import { readdirSync, readFileSync, writeFileSync, statSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { prepararAmbiente, executar, SAIDA } from './ambiente.mjs';
import { carregarDadosNode } from '../src/tools/node/carregar-dados.ts';
import { rodarReplay, primeiraDivergencia } from '../src/tools/replay.ts';

prepararAmbiente();
const dados = await carregarDadosNode();
if (dados.erros.length) throw new Error(dados.erros.join('\n'));
const replays = {};
for (const nome of readdirSync('tests/replays').filter((f) => f.endsWith('.json')).sort()) {
  const replay = JSON.parse(readFileSync(join('tests/replays', nome), 'utf8'));
  const hashes = rodarReplay(replay, dados);
  if (primeiraDivergencia(replay.hashes, hashes)) throw new Error(`Replay ${nome} divergiu no Node`);
  replays[nome] = hashes;
  console.log(`NODE OK ${nome}: ${hashes.length} hashes; último ${hashes.at(-1).hash}`);
}
writeFileSync(join(SAIDA, 'hashes-node.json'), JSON.stringify({ versao: process.version, replays }, null, 2));
writeFileSync(join(SAIDA, 'prova-console.log'), '');
rmSync(join(SAIDA, 'prova.json'), { force: true }); // uma prova antiga nunca pode validar uma execução nova.
const pacote = JSON.parse(readFileSync('package.json', 'utf8'));
const executavel = join(SAIDA, 'win-unpacked', 'Beyblade Simulador.exe'); // claude---(electron) alvo dir
delete process.env.ELECTRON_RUN_AS_NODE;
executar(executavel, ['--prova'], 360_000);
const prova = JSON.parse(readFileSync(join(SAIDA, 'prova.json'), 'utf8'));
if (!prova.ok || !prova.empacotado) throw new Error('Prova não veio do app empacotado');
console.log(readFileSync(join(SAIDA, 'prova-console.log'), 'utf8').split('\n')
  .filter((l) => /OK/.test(l)).join('\n'));
console.log(`Executável: ${executavel} · ${statSync(executavel).size} bytes`);
