// claude---(oficina-tela) o replay com combo da oficina (Replay.combos): monta pelas peças gravadas, sem o arquivo de salvos
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { primeiraDivergencia, rodarReplay, type Replay } from '../../src/tools/replay.ts';

const dados = await carregarDadosNode();
const ler = (nome: string): Replay => JSON.parse(readFileSync(fileURLToPath(new URL(`../replays/${nome}.json`, import.meta.url)), 'utf8')) as Replay;

describe('replay com combo da oficina', () => {
  const r = ler('duelo-pegasus-ldrago');
  const curto = { ...r, ticks: 2000 };
  const fabrica = dados.beys.get(r.beys[0]!)!;

  it('combo com as peças do bey de fábrica = o replay de fábrica (hash igual, o id do combo não entra)', () => {
    const combo = { ...curto, beys: ['combo-igual', r.beys[1]!], combos: [{ ...fabrica.pecas }, null] };
    expect(primeiraDivergencia(rodarReplay(curto, dados), rodarReplay(combo, dados))).toBeNull();
  });

  it('combo trocado roda igual duas vezes e muda o jogo; combos todos null = sem o campo', () => {
    const outra = [...dados.tracks.keys()].find((t) => t !== fabrica.pecas.track)!;
    const combo = { ...curto, beys: ['combo-trocado', r.beys[1]!], combos: [{ ...fabrica.pecas, track: outra }, null] };
    const a = rodarReplay(combo, dados);
    expect(primeiraDivergencia(a, rodarReplay(combo, dados))).toBeNull();
    expect(a.at(-1)!.hash).not.toBe(rodarReplay(curto, dados).at(-1)!.hash);
    expect(primeiraDivergencia(rodarReplay(curto, dados), rodarReplay({ ...curto, combos: [null, null] }, dados))).toBeNull();
  });
});
