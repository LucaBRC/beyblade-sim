// claude---(ferramenta-replay)
// Refaz os replays de referência em tests/replays/. Rodar só quando a física mudou de propósito:
//   npm run replays:regerar
// Mostra o que mudou para ele confirmar antes do commit.

import { spawnSync } from 'node:child_process'; // claude---(juntar-8)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Dados } from '../../content/carregar.ts';
import { carregarDadosNode } from './carregar-dados.ts';
import { rodarReplay, primeiraDivergencia } from '../replay.ts';
import type { Replay } from '../replay.ts';
// claude---(replay-duelo)
import { criarBancada, comandosDeLancamento } from '../bancada/duelo.ts';
import { criarBancadaLab } from '../bancada/lab.ts'; // claude---(arena-lab)
import { compilarArcade } from '../../content/compilar-arcade.ts'; // claude---(arcade-regras)
import { arcadeDaRodada } from '../../content/atributos-rodada.ts';
import { referenciasFamilia } from '../replays-familia.ts'; // claude---(replays-familia)

const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', '..');

/** Um bey sozinho no BB-10, lançado como na bancada (10°, 0,5 m/s, 576 rad/s, x = 120 mm). */
// claude---(replays-4-beys) os 4 beys cobrem as duas pontas (disco e bola) e os dois sentidos de giro
function solo(bey: string, direcao: number): Omit<Replay, 'hashes'> {
  return {
    beys: [bey],
    estadio: 'bb10',
    semente: 1,
    ticks: 20000,
    comandos: [{
      tick: 0, tipo: 'lancar', corpo: 0,
      params: { x: 0.12, z: 0, inclinacao: 0.1745, direcao, velocidade: 0.5, omega: 576, alturaQueda: 0.01 },
    }],
  };
}

// claude---(replay-duelo) dois beys no BB-10, 30 s, lançados como rodarDuelo(banc, a, b, 1) (estilo normal, perturbado)
function duelo(a: string, b: string, dados: Dados): Omit<Replay, 'hashes'> {
  const banc = criarBancada(dados, 'bb10');
  return {
    beys: [a, b], estadio: 'bb10', semente: 1, ticks: 60000,
    comandos: comandosDeLancamento(banc, [banc.spec(a), banc.spec(b)], 1),
  };
}

// claude---(arena-lab) dois beys no estádio de laboratório padrão, 10 s; os parâmetros resolvidos vão no replay
function dueloLab(a: string, b: string, dados: Dados): Omit<Replay, 'hashes'> {
  const banc = criarBancadaLab(dados, 'lab-padrao');
  return {
    beys: [a, b], estadio: 'lab-padrao', lab: banc.lab, semente: 1, ticks: 20000,
    comandos: comandosDeLancamento(banc, [banc.spec(a), banc.spec(b)], 1),
  };
}

// claude---(arcade-regras) o duelo no modo Arcade, 10 s: os números de data/arcade.ts + tuning e os atributos medidos vão
// resolvidos no replay (mudar o tuning depois não muda este replay; mudar a física arcade, sim)
function dueloArcade(a: string, b: string, dados: Dados): Omit<Replay, 'hashes'> {
  return { ...duelo(a, b, dados), ticks: 20000, arcade: arcadeDaRodada(dados, compilarArcade(dados), [a, b]) };
}

/** Entradas dos replays de referência. Replay novo: uma entrada aqui. */
const dados = await carregarDadosNode(RAIZ);
const REFERENCIAS: Record<string, Omit<Replay, 'hashes'>> = {
  'solo-pegasus': solo('storm-pegasus-105rf', 1.5708),
  'solo-ldrago': solo('meteo-l-drago-lw105lf', -1.5708), // giro esquerdo: lançado espelhado
  'solo-leone': solo('rock-leone-145wb', 1.5708),
  'solo-libra': solo('flame-libra-t125es', 1.5708),
  // claude---(replay-duelo)
  'duelo-pegasus-ldrago': duelo('storm-pegasus-105rf', 'meteo-l-drago-lw105lf', dados),
  'lab-duelo-pegasus-ldrago': dueloLab('storm-pegasus-105rf', 'meteo-l-drago-lw105lf', dados), // claude---(arena-lab)
  'arcade-pegasus-libra': dueloArcade('storm-pegasus-105rf', 'flame-libra-t125es', dados), // claude---(arcade-regras)
  ...referenciasFamilia(dados), // claude---(replays-familia) uma ponta de cada família até parar, a rodada da tela e o dt de 4 kHz
};

for (const [nome, entrada] of Object.entries(REFERENCIAS)) {
  const arquivo = join(RAIZ, 'tests', 'replays', `${nome}.json`);
  const hashes = rodarReplay(entrada, dados);
  if (existsSync(arquivo)) {
    const antigo = JSON.parse(readFileSync(arquivo, 'utf8')) as Replay;
    const d = primeiraDivergencia(antigo.hashes, hashes);
    console.log(d ? `${nome}: MUDOU a partir do tick ${d.tick} (${d.esperado} → ${d.obtido})` : `${nome}: igual`);
  } else {
    console.log(`${nome}: novo`);
  }
  writeFileSync(arquivo, JSON.stringify({ ...entrada, hashes }, null, 2) + '\n');
}

// claude---(juntar-8) a trava dos ganchos (tests/sim/trava-ganchos) regrava no mesmo comando (conferente Opus da A2)
const trava = spawnSync(
  'npx', ['vitest', 'run', 'tests/sim/trava-ganchos.test.ts'], { cwd: RAIZ, stdio: 'inherit', shell: true, env: { ...process.env, TRAVA_GERAR: '1' } }
);
console.log(trava.status === 0 ? 'trava-ganchos: regravada' : 'trava-ganchos: FALHOU ao regravar');
