// claude---(arcade-status) os protótipos dos status do modo Arcade (toggle arcade.status.modelo): o neutro, as razões, a marcha do SPD, o SPD pela ponta
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../src/content/atributos-rodada.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarParamsAtributos, brutos } from '../../src/content/atributos-arcade.ts';
import { bracoDeContato, spdDoBey } from '../../src/content/atributos-status.ts';
import { numerosArcade, regrasArcade, perdaPassiva } from '../../src/regras/arcade.ts';
import { coiceStatus, marchar, razaoDano, V_TETO } from '../../src/regras/arcade-status.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { enfileirar, hashMundo, passo, DT } from '../../src/sim/mundo.ts';
import { criarMundoDeJogo } from '../../src/regras/mundo.ts'; // claude---(a2-ganchos)
import { choqueControlado } from './arcade-dano-cena.ts';
import { rodarReplay, type Replay } from '../../src/tools/replay.ts';

// claude---(testes-padroes) padrão do dono 04-10-2026: o Atributos v3 (notas 0–10) é o padrão; este arquivo confere a escala antiga de 0–2, então fixa o modelo
// 0
const padrao = await carregarDadosNode();
const dados: typeof padrao = { ...padrao, tuning: { ...padrao.tuning, 'arcade.atributos.modelo': 0 } };
const P = 'storm-pegasus-105rf', L = 'flame-libra-t125es';
const comModelo = (m: number) => compilarArcade({ ...dados, tuning: { ...dados.tuning, 'arcade.status.modelo': m } });
const k = compilarParamsAtributos(dados)!;

describe('status: o neutro (modelo 0 = hoje)', () => {
  it('o padrão do jogo é 0, e 0 não entra no objeto das regras nem no hash', () => {
    expect(dados.tuning['arcade.status.modelo']).toBe(0);
    expect('statusModelo' in compilarArcade(dados).regras).toBe(false);
    expect(comModelo(1).regras.statusModelo).toBe(1);
    const corpos = [{ atk: 1.5, def: 0.7, sta: 1.2 }];
    expect(numerosArcade(regrasArcade({ corpos, statusModelo: 0 }))).toEqual(numerosArcade(regrasArcade({ corpos })));
    expect(numerosArcade(regrasArcade({ corpos, statusModelo: 2 }))).not.toEqual(numerosArcade(regrasArcade({ corpos })));
  });
  it('modelo 0 e as regras sem o campo dão o mesmo choque, bit a bit', () => {
    const a = arcadeDaRodada(dados, compilarArcade(dados), [P, L]);
    const b = arcadeDaRodada(dados, { ...a, regras: { ...a.regras, statusModelo: 0 } }, [P, L]);
    expect(choqueControlado(dados, P, L, b)).toEqual(choqueControlado(dados, P, L, a));
  });
  it('só 0, 1 e 2 existem; o fator pas troca o 1/STA da perda passiva', () => {
    expect(() => regrasArcade({ statusModelo: 3 })).toThrow('statusModelo');
    // claude---(arcade-status) revisão: pas só vale com o modelo 1 ou 2; com 0 ou ausente, 1/STA como antes
    const corpos = [{ atk: 1, def: 1, sta: 2, pas: 0.8 }];
    for (const m of [1, 2]) expect(perdaPassiva(regrasArcade({ corpos, statusModelo: m }), 0)).toBe(0.8);
    expect(perdaPassiva(regrasArcade({ corpos }), 0)).toBe(0.5);
    expect(perdaPassiva(regrasArcade({ corpos, statusModelo: 0 }), 0)).toBe(0.5);
  });
  it('hash −9: pas ausente e pas = 1 (perdas diferentes com STA ≠ 1) dão hashes diferentes; com STA = 1, iguais', () => {
    const h = (pas?: number, sta = 2) => numerosArcade(
      regrasArcade({ statusModelo: 1, corpos: [{ atk: 1, def: 1, sta, ...(pas === undefined ? {} : { pas }) }] })
    );
    expect(h(undefined)).not.toEqual(h(1));
    expect(h(undefined, 1)).toEqual(h(1, 1));
  });
});

describe('status: as razões (ρ) e o recuo', () => {
  it('ATK = DEF não muda nada (ρ = 1, recuo 1) nos dois modelos', () => {
    for (const m of [1, 2]) {
      const r = regrasArcade({ statusModelo: m });
      expect(razaoDano(r, 1.2, 1.2)).toBe(1);
      expect(coiceStatus(r, 1.2, 1.2)).toBe(1);
    }
  });
  it('modelo 1: a razão de hoje (1,6/0,6 = 2,67), recuo √ρ preso em [0,6; 1,6]; modelo 2: parcela, em (0, 2)', () => {
    const r1 = regrasArcade({ statusModelo: 1 }), r2 = regrasArcade({ statusModelo: 2 });
    expect(razaoDano(r1, 1.6, 0.6)).toBeCloseTo(2.6667, 4);
    expect(coiceStatus(r1, 1.6, 0.6)).toBe(1.6);
    expect(coiceStatus(r1, 0.6, 1.6)).toBeCloseTo(0.6124, 4);
    expect(razaoDano(r2, 1.6, 0.6)).toBeCloseTo(1.4545, 4);
    expect(razaoDano(r2, 0.6, 1.6)).toBeCloseTo(0.5455, 4);
    expect(razaoDano(r2, 1.6, 0.6) / razaoDano(r2, 0.6, 1.6)).toBeLessThan(razaoDano(r1, 1.6, 0.6) / razaoDano(r1, 0.6, 1.6) / 2);
  });
  // Achado do protótipo (docs/agentes/nuvem/arcade-status-resultado.md): tirar a dupla contagem da batida física tira do Libra a maior
  // parte do 2× da aceitação de hoje (2,2–2,5×, a 500 rad/s por N·s); modelo 1 dá ~1,4×, modelo 2 ~1,1× (limitado em (0, 2) por construção).
  it('o choque controlado (rampa vencida, Pegasus a 0,6 m/s no Libra): o Libra ainda perde mais, o modelo 2 menos que o 1; determinístico', () => {
    const razao = (m: number): number => {
      const a = arcadeDaRodada(dados, comModelo(m), [P, L]), s = { ...a, regras: { ...a.regras, danoRampa: 0 } };
      const c = choqueControlado(dados, P, L, s, 0.6);
      expect(choqueControlado(dados, P, L, s, 0.6)).toEqual(c);
      return c.alvo / c.atacante;
    };
    const [r0, r1, r2] = [0, 1, 2].map(razao) as [number, number, number];
    expect(r2).toBeGreaterThan(1);
    expect(r2).toBeLessThan(r1);
    expect(r1).toBeLessThan(r0);
    expect(r0).toBeGreaterThanOrEqual(2); // a aceitação de hoje fica de pé com o modelo 0
  });
});

describe('status: SPD pela ponta e a marcha', () => {
  it('o braço de contato: plana e borracha = o raio do apoio; bola e afiada = raio · sen 10°', () => {
    expect(bracoDeContato(compilarBey(P, dados))).toBeCloseTo(1.89, 6); // borracha de 1,89 mm
    expect(bracoDeContato(compilarBey(L, dados))).toBeCloseTo(0.75 * 0.173648, 4); // afiada de 0,75 mm
  });
  it('SPD: afiada < bola < plana; sempre em [piso, teto]', () => {
    const spd = (id: string) => spdDoBey(compilarBey(id, dados), k);
    expect(spd(L)).toBeLessThan(spd('earth-eagle-145wd'));
    expect(spd('earth-eagle-145wd')).toBeLessThan(spd('mercury-anubis-85xf'));
    for (const id of dados.beys.keys()) expect(spd(id)).toBeGreaterThanOrEqual(k.piso), expect(spd(id)).toBeLessThanOrEqual(k.teto);
  });
  it('pas: modelo 1 = 1 sem ajuste do dono; modelo 2 faz a vida valer STA × a vida mediana', () => {
    const [a1, a2] = [1, 2].map((m) => arcadeDaRodada(dados, comModelo(m), [P, L]).regras.corpos!);
    expect(a1!.map((c) => c.pas)).toEqual([1, 1]);
    const vida = [P, L].map((id) => brutos(compilarBey(id, dados)).vida);
    // claude---(fonte-unica) premissa nova, decisão do dono 06-10-2026 (A6 da revisão): pas·sta = vida / vidaRef, e vidaRef (atributos-status.ts) é a mediana
    // da vida do ELENCO quando existe (no modelo 0 sempre), senão a âncora congelada. Hoje: Pegasus 2,723 (÷ 33,07 congelada) → 0,749 (÷ mediana do elenco).
    const vidaRef = k.vidaElenco?.mediana ?? k.ancora.sta.mediana;
    expect(k.vidaElenco).not.toBeNull();
    a2!.forEach((c, i) => expect(c.pas! * c.sta).toBeCloseTo(vida[i]! / vidaRef, 12));
  });
  const andando = (spd: number | undefined, vx: number) => {
    const spec = compilarBey(P, dados);
    const m = criarMundoDeJogo(
      { chao: criarChaoPlano(), beys: [spec], semente: 1, arcade: { statusModelo: 1, corpos: [{ atk: 1, def: 1, sta: 1, ...(spd ? { spd } : {}) }] } }
    );
    enfileirar(
      m, { tick: 0, tipo: 'lancar', corpo: 0, params: { x: 0, z: 0, inclinacao: 0, direcao: 0, velocidade: vx, omega: 500, alturaQueda: 0.05, fase: 0 } }
    );
    passo(m);
    return Math.hypot(m.corpos[0]!.v.x, m.corpos[0]!.v.z);
  };
  it('SPD 1,6 acelera (λ·0,6·dt por tick), 0,6 freia, 1 e sem SPD não mexem; nunca passa de V_TETO ao acelerar', () => {
    const neutro = andando(undefined, 0.5);
    expect(andando(1.6, 0.5)).toBeGreaterThan(neutro);
    expect(andando(0.6, 0.5)).toBeLessThan(neutro);
    expect(andando(1, 0.5)).toBe(neutro);
    expect(andando(1.6, 0.5) / neutro).toBeCloseTo(1 + 0.5 * 0.6 * DT, 6);
    const m = criarMundoDeJogo({ chao: criarChaoPlano(), beys: [compilarBey(P, dados)], semente: 1 });
    expect(() => marchar(m.corpos, regrasArcade(), new Map(), DT)).not.toThrow();
    expect(V_TETO).toBe(1.5);
  });
  it('marchar direto (revisão, ternários): a trava em V_TETO é exata, acima dela não mexe, o freio para em zero', () => { // claude---(arcade-status)
    const m = criarMundoDeJogo({ chao: criarChaoPlano(), beys: [compilarBey(P, dados)], semente: 1 });
    enfileirar(
      m, { tick: 0, tipo: 'lancar', corpo: 0, params: { x: 0, z: 0, inclinacao: 0, direcao: 0, velocidade: 0, omega: 500, alturaQueda: 0.05, fase: 0 } }
    );
    passo(m);
    const c = m.corpos[0]!, r = (spd: number) => regrasArcade({ statusModelo: 1, corpos: [{ atk: 1, def: 1, sta: 1, spd }] });
    const vh = (vx: number, spd: number, dt: number) => { c.v = { x: vx, y: -0.1, z: 0 }; marchar(m.corpos, r(spd), new Map(), dt); return c.v; };
    expect(vh(1.4, 1.6, 1).x).toBeCloseTo(V_TETO, 12); // 1,4·(1 + 0,3) = 1,82 → 1,5 (o fator alvo/vh arredonda no último bit)
    expect(vh(1.6, 1.6, 1).x).toBe(1.6); // já acima do teto: fica
    expect(vh(0.5, 0.6, 10).x).toBe(0); // 1 + 0,5·(−0,4)·10 = −1 → para em 0, sem inverter
    expect(vh(0.5, 0.6, 10).y).toBe(-0.1); // a vertical não muda
  });
  it('o hash do mundo com o modelo é determinístico', () => {
    const rodar = () => {
      const m = criarMundoDeJogo(
        {
          chao: criarChaoPlano(), beys: [compilarBey(P, dados)], semente: 3, arcade: { statusModelo: 2, corpos: [{ atk: 1, def: 1, sta: 1, spd: 1.4, pas: 1 }] }
        }
      );
      enfileirar(
        m, { tick: 0, tipo: 'lancar', corpo: 0, params: { x: 0, z: 0, inclinacao: 0.1, direcao: 0, velocidade: 0.5, omega: 500, alturaQueda: 0.05, fase: 0 } }
      );
      for (let i = 0; i < 200; i++) passo(m); return hashMundo(m);
    };
    expect(rodar()).toBe(rodar());
  });
});

describe('status: replay com o modelo', () => {
  it('um replay gravado com o modelo 2 (o ArcadeDaBatalha vai no JSON, com statusModelo, spd e pas) roda de novo com os mesmos hashes', () => {
    const arcade = arcadeDaRodada(dados, comModelo(2), [P, L]);
    const lanc = { z: 0, inclinacao: 0.1, direcao: 0, omega: 500, alturaQueda: 0.02, fase: 0 };
    const base: Omit<Replay, 'hashes'> = {
      beys: [P, L], estadio: 'bb10', semente: 5, ticks: 600, arcade,
      comandos: [
        { tick: 0, tipo: 'lancar', corpo: 0, params: { ...lanc, x: -0.05, velocidade: 0.8 } },
        { tick: 0, tipo: 'lancar', corpo: 1, params: { ...lanc, x: 0.05, velocidade: 0.3 } }
      ],
    };
    const gravado = JSON.parse(JSON.stringify(base)) as Omit<Replay, 'hashes'>; // o que o arquivo do replay guarda
    expect(gravado.arcade!.regras.statusModelo).toBe(2);
    expect(gravado.arcade!.regras.corpos![0]!.spd).toBeGreaterThan(1);
    const a = rodarReplay(base, dados), b = rodarReplay(gravado, dados);
    expect(b).toEqual(a);
    const sem = rodarReplay({ ...base, arcade: arcadeDaRodada(dados, comModelo(0), [P, L]) }, dados);
    expect(sem[sem.length - 1]!.hash).not.toBe(a[a.length - 1]!.hash); // o modelo muda o jogo (e o hash)
  });
});
