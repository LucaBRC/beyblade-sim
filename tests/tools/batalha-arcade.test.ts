// claude---(arcade-choque) quem liga a camada arcade: só a batalha; o replay (e a bancada) rodam a física pura
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { montarMundoDoReplay, type Replay } from '../../src/tools/replay.ts';
import { SEM_ARCADE } from '../../src/regras/arcade.ts';
import { arcadeDaRodada } from '../../src/content/atributos-rodada.ts'; // claude---(firmeza-eixo)
import { perdaPassiva } from '../../src/regras/arcade.ts'; // claude---(firmeza-eixo)

const dados = await carregarDadosNode();

describe('camada arcade: quem liga', () => {
  it('a batalha liga: as regras do data/arcade.ts e o ar escalado', () => {
    const a = compilarArcade(dados);
    expect(a.regras.forcaChoque).not.toBeNull();
    const r = novaRodada(criarContexto(dados), 'storm-pegasus-105rf', 'rock-leone-145wb', 1);
    // claude---(firmeza-eixo) com os atributos de cada lado
    expect(r.mundo.arcade).toEqual(arcadeDaRodada(dados, a, ['storm-pegasus-105rf', 'rock-leone-145wb']).regras);
    // claude---(firmeza-eixo) o STA do lado
    expect(r.specs[0].ar.c).toBe(compilarBey('storm-pegasus-105rf', dados).ar.c * a.escalaAr * perdaPassiva(r.mundo.arcade, 0));
    expect(r.velocidade).toBe(a.velocidade); // claude---(arcade-feel) segundos de sim por segundo real
    expect(a.velocidade).toBe(1); // claude---(testes-padroes) padrão do dono 04-10-2026: 1× (era 1,25)
  });

  it('o replay roda a física pura', () => {
    const replay = JSON.parse(readFileSync(fileURLToPath(new URL('../replays/duelo-pegasus-ldrago.json', import.meta.url)), 'utf8')) as Replay;
    const m = montarMundoDoReplay(replay, dados);
    expect(m.arcade).toEqual(SEM_ARCADE);
    expect(m.corpos[0]!.spec.ar.c).toBe(compilarBey(replay.beys[0]!, dados).ar.c);
  });
});
