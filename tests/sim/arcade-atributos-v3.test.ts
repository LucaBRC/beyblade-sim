// claude---(atributos-v3)
import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../src/content/atributos-rodada.ts';
import { numerosArcade, perdaPassiva, regrasArcade } from '../../src/regras/arcade.ts';
import { coiceStatus, modeloStatus, razaoDano } from '../../src/regras/arcade-status.ts';
import { rodarReplay, type Replay } from '../../src/tools/replay.ts';
import { choqueControlado } from './arcade-dano-cena.ts';

// claude---(testes-padroes) padrão do dono 04-10-2026: o Atributos v3 (notas 0–10) é o padrão; este arquivo confere a escala antiga de 0–2, então fixa o modelo
// 0
const padrao = await carregarDadosNode();
const dados: typeof padrao = { ...padrao, tuning: { ...padrao.tuning, 'arcade.atributos.modelo': 0 } };
it('v3 desligado preserva objeto, hash e os 20 checkpoints do replay Arcade gravado', () => {
  expect(compilarArcade(dados).regras).not.toHaveProperty('atributosV3');
  const a = arcadeDaRodada(dados, compilarArcade(dados), ['storm-pegasus-105rf', 'flame-libra-t125es']);
  const b = { ...a, regras: { ...a.regras, atributosV3: false } };
  expect(numerosArcade(a.regras)).toEqual(numerosArcade(b.regras));
  expect(
    choqueControlado(dados, 'storm-pegasus-105rf', 'flame-libra-t125es', a)
  ).toEqual(choqueControlado(dados, 'storm-pegasus-105rf', 'flame-libra-t125es', b));
  const replay = JSON.parse(readFileSync(new URL('../replays/arcade-pegasus-libra.json', import.meta.url), 'utf8')) as Replay;
  expect(rodarReplay(replay, dados)).toEqual(replay.hashes);
}, 20000);

it('v3 usa parcela no dano, batida sem atributos, recuo físico e perda normalizada; hash −12', () => {
  const r = regrasArcade({ atributosV3: true, hp: 2, corpos: [{ atk: 1.5, def: 0.5, sta: 1.5, pas: 0.8 }] });
  expect(modeloStatus(r)).toBe(2); // ativa o caminho sem ATK/DEF no giroPancada
  expect(razaoDano(r, 1.5, 0.5)).toBe(1.5);
  expect(coiceStatus(r)).toBe(1); // claude---(opcoes-j) sem o ATK e a DEF no recuo
  expect(perdaPassiva(r, 0)).toBe(0.4);
  expect(numerosArcade(r).slice(-3)).toEqual([-12, 1, 0.4]);
  expect(numerosArcade(regrasArcade({ atributosV3: true }))).toContain(-12);
  expect(numerosArcade(regrasArcade({ atributosV3: false }))).toEqual([]);
});

it('sem dano extra, variar ATK/DEF no v3 não reaplica atributos à pancada física', () => {
  const d = { ...dados, tuning: { ...dados.tuning, 'arcade.atributos.modelo': 1 } };
  const a = arcadeDaRodada(d, compilarArcade(d), ['storm-pegasus-105rf', 'flame-libra-t125es']);
  const base = { ...a, regras: { ...a.regras, danoEscala: null } };
  const outro = { ...base, regras: { ...base.regras, corpos: base.regras.corpos!.map((x) => ({ ...x, atk: 0.5, def: 1.5 })) } };
  expect(choqueControlado(d, 'storm-pegasus-105rf', 'flame-libra-t125es', base)).toEqual(
    choqueControlado(d, 'storm-pegasus-105rf', 'flame-libra-t125es', outro)
  );
});
