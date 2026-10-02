// claude---(ferramenta-replay)
// Refaz os replays de referência em tests/replays/. Rodar só quando a física mudou de propósito:
//   npm run replays:regerar
// Mostra o que mudou para ele confirmar antes do commit.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { carregarDadosNode } from './carregar-dados.ts';
import { rodarReplay, primeiraDivergencia } from '../replay.ts';
import type { Replay } from '../replay.ts';

const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', '..');

/** Entradas dos replays de referência. Replay novo: uma entrada aqui. */
const REFERENCIAS: Record<string, Omit<Replay, 'hashes'>> = {
  'solo-pegasus': {
    beys: ['storm-pegasus-105rf'],
    estadio: 'bb10',
    semente: 1,
    ticks: 20000,
    comandos: [{
      tick: 0, tipo: 'lancar', corpo: 0,
      params: { x: 0.12, z: 0, inclinacao: 0.1745, direcao: 1.5708, velocidade: 0.5, omega: 576, alturaQueda: 0.01 },
    }],
  },
};

const dados = await carregarDadosNode(RAIZ);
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
