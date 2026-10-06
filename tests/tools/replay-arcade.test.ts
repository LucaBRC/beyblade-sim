// claude---(arcade-regras) T0: o replay carrega o modo Arcade inteiro (Replay.arcade) e o hashMundo o vê
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { montarMundoDoReplay, rodarReplay, primeiraDivergencia, type Replay } from '../../src/tools/replay.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { perdaPassiva } from '../../src/regras/arcade.ts';

const dados = await carregarDadosNode();
const ler = (nome: string): Replay => JSON.parse(readFileSync(fileURLToPath(new URL(`../replays/${nome}.json`, import.meta.url)), 'utf8')) as Replay;

describe('replay com o modo Arcade', () => {
  const r = ler('arcade-pegasus-libra');

  it('guarda as regras resolvidas, com os atributos de cada corpo', () => {
    expect(r.arcade).toBeDefined();
    expect(r.arcade!.regras.corpos).toHaveLength(2);
    expect(r.arcade!.regras.danoEscala).not.toBeNull();
  });

  it('o mundo do replay liga as regras e o ar de cada lado (1/(hp·STA) do corpo dele)', () => {
    const m = montarMundoDoReplay(r, dados);
    expect(m.arcade).toEqual(r.arcade!.regras);
    r.beys.forEach((id, i) => expect(m.corpos[i]!.spec.ar.c).toBe(compilarBey(id, dados).ar.c * (r.arcade!.escalaAr * perdaPassiva(r.arcade!.regras, i))));
  });

  it('roda de novo com os mesmos hashes; sem o campo, outro jogo (o hash vê o arcade)', () => {
    const curto = { ...r, ticks: 4000 };
    const a = rodarReplay(curto, dados);
    expect(primeiraDivergencia(r.hashes.slice(0, 4), a)).toBeNull();
    const { arcade: _sem, ...puro } = curto;
    expect(rodarReplay(puro, dados)[0]!.hash).not.toBe(a[0]!.hash);
  });
});
