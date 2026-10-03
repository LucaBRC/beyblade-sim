// claude---(fatos-contato)
// Fato 'contato' (opcional, só saída) e comando 'impulso' (empurrão do especial, custa giro).
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada, comandosDeLancamento } from '../../src/tools/bancada/duelo.ts';
import { len, v } from '../../src/core/vec3.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { giro } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo, hashMundo, DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import type { Comando, ComandoImpulso, Fato } from '../../src/sim/comandos.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

type Contato = Extract<Fato, { tipo: 'contato' }>;
const soContatos = (fs: readonly Fato[]): Contato[] => fs.filter((f): f is Contato => f.tipo === 'contato');

const banc = criarBancada(await carregarDadosNode());
const COS_15 = Math.cos((15 * Math.PI) / 180); // claude---(pilha-assento)
const BEYS = ['storm-pegasus-105rf', 'meteo-l-drago-lw105lf'] as const;

/** O duelo de referência (semente 1) do replay, com ou sem os fatos de contato. */
function duelo(cada: number | null, ticks: number, semente = 1) { // claude---(f2b-ligar) semente
  const specs = BEYS.map((id) => banc.spec(id)) as [ReturnType<typeof banc.spec>, ReturnType<typeof banc.spec>];
  const m = criarMundo({
    chao: banc.chao, beys: specs, semente, materiais: banc.materiais, arena: banc.arena,
    ...(cada === null ? {} : { fatosContato: { cada } }),
  });
  for (const c of comandosDeLancamento(banc, specs, semente)) enfileirar(m, c);
  const fatos: Fato[] = [];
  const hashes: string[] = [];
  // claude---(manifold) pontos ativos (jn > 0) de cada tick, no total e no par bey × bey
  const ativos = new Map<number, { total: number; beyBey: number }>();
  while (m.tick < ticks) {
    fatos.push(...passo(m));
    const u = m.ultimoPasso!, par = u.coleta.pares[0];
    const total = u.impulsos.filter((j) => j > 0).length;
    const beyBey = par ? u.impulsos.slice(par.inicio, par.fim).filter((j) => j > 0).length : 0;
    if (total) ativos.set(m.tick - 1, { total, beyBey });
    if (m.tick % 500 === 0) hashes.push(hashMundo(m));
  }
  return { m, fatos, hashes, ativos };
}

describe('fato contato', () => {
  it('desligado (padrão): nenhum fato contato', () => {
    const { fatos } = duelo(null, 6000);
    expect(soContatos(fatos)).toHaveLength(0);
    expect(fatos.some((f) => f.tipo === 'lancou')).toBe(true);
  });

  it('ligado ou desligado, o hash do mundo é idêntico em todos os pontos do duelo (60 000 ticks)', () => {
    const sem = duelo(null, 60000);
    for (const cada of [1, 20]) {
      const com = duelo(cada, 60000);
      expect(soContatos(com.fatos).length).toBeGreaterThan(0);
      expect(com.hashes).toEqual(sem.hashes);
      expect(hashMundo(com.m)).toBe(hashMundo(sem.m));
      // os outros fatos também não mudam
      expect(com.fatos.filter((f) => f.tipo !== 'contato')).toEqual(sem.fatos);
    }
  });

  // claude---(massa-aberta) 6000 ticks (3 s): com a inércia por voxel o 1º choque da semente 1 caiu no tick 3514 (antes < 2000)
  // claude---(f2b-ligar) semente 2: com o atrito em bloco, a L-Drago da semente 1 sai no tick 2655 depois de um choque de um
  // tick só (1995), sem par com 2+ pontos ativos; na semente 2 há 5 ticks de choque e 2 grupos com 2+ pontos em 6000 ticks
  // claude---(f2b-ligar) semente 7: com a disco-chao, a crista em ressalto e o contato macio, nenhuma das sementes 1–6 e 8
  // tem par com 2+ pontos ativos em 6000 ticks (com ou sem o macio); a 7 tem 10 ticks de choque e 1 com 2 pontos
  it('no duelo curto (6000 ticks, com o choque), cada fato tem par, corpos, normal, força e materiais coerentes', () => {
    const { fatos, ativos } = duelo(1, 6000, 7);
    const cs = soContatos(fatos);
    // claude---(manifold) um fato por ponto ativo: em cada tick, tantos fatos quantos pontos com jn > 0 (no total e no bey × bey)
    const contagem = new Map<number, { total: number; beyBey: number }>();
    for (const c of cs) {
      const n = contagem.get(c.tick) ?? { total: 0, beyBey: 0 };
      contagem.set(c.tick, { total: n.total + 1, beyBey: n.beyBey + (c.par === 'bey-bey' ? 1 : 0) });
    }
    expect(contagem).toEqual(ativos);
    const pares = new Set(cs.map((c) => c.par));
    expect(pares).toEqual(new Set(['ponta-chao', 'roda-chao', 'bey-bey']));
    for (const c of cs) {
      expect(c.forca).toBeGreaterThan(0);
      expect(c.deslizamento).toBeGreaterThanOrEqual(0);
      expect(Number.isFinite(c.giroRelativo)).toBe(true);
      expect(Math.abs(len(c.normal) - 1)).toBeLessThan(1e-9);
      expect(c.materiais).toHaveLength(2);
      if (c.par === 'bey-bey') {
        expect([c.a, c.b]).toEqual([0, 1]);
      } else {
        expect([0, 1]).toContain(c.a);
        expect(c.b).toBe(-1);
        expect(c.materiais[1]).toBe('plastico');
      }
      // claude---(pilha-assento) D4c: a normal da ponta sai do chão sem depender da trajetória (normal.y > 0,5 caía no lábio a 64°).
      // Medido (disco.ts da disco-chao, 60 000 ticks): pior 9,89° em 69 327 fatos (tick 949, crista, r = 125,3 mm); não cai ao
      // arredondamento: a normal do disco perde a parte na tangente do giro. claude---(crista-normal) no TOCADO, não no ponto
      if (c.par === 'ponta-chao') { // (centro de pressão, centro + raio·t: na crista exata cai do outro lado do pé dela)
        const nc = banc.chao.normal(c.tocado.x, c.tocado.z);
        expect(c.normal.y).toBeGreaterThan(0);
        expect(c.normal.x * nc.x + c.normal.y * nc.y + c.normal.z * nc.z).toBeGreaterThanOrEqual(COS_15);
      }
    }
    // claude---(manifold) um por ponto de contato: no mesmo tick, nenhum (a, b, par, ponto) repete;
    // com o manifold um par tem até 3 pontos (cada um com o seu material), então (a, b, par) repete no máximo 3 vezes
    const chaves = cs.map((c) => `${c.tick}/${c.a}/${c.b}/${c.par}/${c.ponto.x}/${c.ponto.y}/${c.ponto.z}`);
    expect(new Set(chaves).size).toBe(chaves.length);
    const porPar = new Map<string, number>();
    for (const c of cs) { const k = `${c.tick}/${c.a}/${c.b}/${c.par}`; porPar.set(k, (porPar.get(k) ?? 0) + 1); }
    expect(Math.max(...porPar.values())).toBeLessThanOrEqual(3);
    // claude---(fatos-multiponto) o '>= 2 pontos no mesmo tick' saiu daqui: no duelo dependia da trajetória (1º par multiponto: tick 5303 → 27797
    // com a crista em ressalto). Agora é conferido, sem afrouxar, na cena garantida de fatos-multiponto.test.ts
  });

  it('bey parado em pé na ponta flat: um contato ponta-chao com força normal = m·g (±2%)', () => {
    const spec = specTeste({ ponta: { forma: 'flat', raio: 0.003 } });
    const m = criarMundo({ chao: criarChaoPlano(), beys: [spec], semente: 1, fatosContato: { cada: 1 } });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(600) });
    const fatos: Fato[] = [];
    for (let i = 0; i < 2000; i++) fatos.push(...passo(m));
    const cs = soContatos(fatos);
    expect(cs.every((c) => c.par === 'ponta-chao' && c.a === 0 && c.b === -1)).toBe(true);
    const ultimos = cs.filter((c) => c.tick >= 1800);
    expect(ultimos).toHaveLength(200);
    const mg = spec.massa * GRAVIDADE;
    const media = ultimos.reduce((s, c) => s + c.forca, 0) / ultimos.length;
    expect(Math.abs(media / mg - 1)).toBeLessThan(0.02);
    const u = ultimos.at(-1) as Contato;
    expect(u.normal.y).toBeCloseTo(1, 9);
    expect(u.deslizamento).toBeLessThan(0.01);
    expect(Math.abs(u.giroRelativo / giro(m.corpos[0]!))).toBeCloseTo(1, 6);
    expect(u.materiais).toEqual(['plastico', 'plastico']);
  });

  it('cada = 20: só os ticks múltiplos de 20; cada inválido não passa', () => {
    const m = criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1, fatosContato: { cada: 20 } });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(600) });
    const ticks = new Set<number>();
    for (let i = 0; i < 200; i++) for (const c of soContatos(passo(m))) ticks.add(c.tick);
    expect([...ticks].sort((x, y) => x - y).every((t) => t % 20 === 0)).toBe(true);
    expect(ticks.size).toBeGreaterThanOrEqual(9);
    for (const cada of [0, -1, 1.5, NaN]) {
      expect(() => criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1, fatosContato: { cada } })).toThrow('cada');
    }
  });
});

// ---------------------------------------------------------------------------------------------------
/** Dois mundos iguais em voo livre (chão a −1 m, sem ar); o segundo recebe o impulso. */
function emVoo(extra: Comando[]) {
  const m = criarMundo({ chao: criarChaoPlano(-1), beys: [specTeste()], semente: 1 });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...lancamentoParado(300, 0.1), velocidade: 0.7, alturaQueda: 1, direcao: 0.4 } });
  for (const c of extra) enfileirar(m, c);
  return m;
}

describe('comando impulso', () => {
  const J = v(0.012, -0.003, 0.02);
  const cmd = (custoGiro: number, tick = 30): ComandoImpulso => ({ tick, tipo: 'impulso', corpo: 0, impulso: J, custoGiro });

  it('muda o momento linear em exatamente o impulso e |L| em (1 − custoGiro), ±1e-12, no tick marcado', () => {
    for (const custo of [0, 0.1, 0.37, 1]) {
      const base = emVoo([]), com = emVoo([cmd(custo)]);
      for (let i = 0; i < (custo === 1 ? 31 : 80); i++) { // custo 1 zera o giro: o bey para e deixa de se mover
        passo(base); passo(com);
        if (i === 29) { // tick 29: o impulso é do tick 30, ainda não valeu
          expect(com.corpos[0]!.v).toEqual(base.corpos[0]!.v);
          expect(com.corpos[0]!.L).toEqual(base.corpos[0]!.L);
        }
      }
      const a = base.corpos[0]!, b = com.corpos[0]!, mass = a.spec.massa;
      expect(Math.abs(mass * (b.v.x - a.v.x) - J.x)).toBeLessThan(1e-12);
      expect(Math.abs(mass * (b.v.y - a.v.y) - J.y)).toBeLessThan(1e-12);
      expect(Math.abs(mass * (b.v.z - a.v.z) - J.z)).toBeLessThan(1e-12);
      expect(Math.abs(len(b.L) - (1 - custo) * len(a.L))).toBeLessThan(1e-12);
    }
  });

  it('é determinístico e entra no hash (com impulso ≠ sem impulso; repetido = igual)', () => {
    const r = (c: Comando[]) => { const m = emVoo(c); for (let i = 0; i < 100; i++) passo(m); return hashMundo(m); };
    expect(r([cmd(0.1)])).toBe(r([cmd(0.1)]));
    expect(r([cmd(0.1)])).not.toBe(r([]));
    expect(r([cmd(0.1, 40)])).not.toBe(r([cmd(0.1, 41)]));
  });

  it('corpo ainda não lançado ou já parado: o impulso é ignorado', () => {
    const m = criarMundo({ chao: criarChaoPlano(-1), beys: [specTeste()], semente: 1 });
    enfileirar(m, cmd(0.5, 0));
    passo(m);
    expect(m.corpos[0]!.v).toEqual(v(0, 0, 0));
  });

  it('valida custoGiro em [0, 1], impulso finito, tick e corpo (como o lançar)', () => {
    const m = emVoo([]);
    for (const custoGiro of [-0.01, 1.01, NaN, Infinity]) expect(() => enfileirar(m, cmd(custoGiro))).toThrow('custoGiro');
    expect(() => enfileirar(m, { ...cmd(0.1), impulso: v(NaN, 0, 0) })).toThrow('impulso');
    expect(() => enfileirar(m, { ...cmd(0.1), corpo: 3 })).toThrow('não existe');
    passo(m); passo(m);
    expect(() => enfileirar(m, cmd(0.1, 0))).toThrow('já está');
    expect(m.fila).toHaveLength(1); // só o lançar; nenhum inválido entrou na fila
    expect(DT).toBe(1 / 2000);
  });
});
