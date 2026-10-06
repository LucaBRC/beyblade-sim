// claude---(preset-realista)
// O preset Realista (data/presets-arcade.ts): bate com o arcade de antes do merge arcade-regras (git f80447b), compila sem
// o modo Arcade, passa pelo canal da janela (e pela tecla B, que chama `escolher`), fica lembrado e reproduz no replay.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { GRUPOS_OPCIONAIS } from '../../src/content/arcade.ts';
import { ARCADE_NEUTRO } from '../../src/content/compilar-arcade.ts';
import { arcadeDoPreset } from '../../src/content/presets-arcade.ts';
import { numerosArcade } from '../../src/regras/arcade.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import type { Mensagem } from '../../src/tools/painel-arcade/protocolo.ts';
import { primeiraDivergencia, rodarReplay, type Replay } from '../../src/tools/replay.ts';
import { criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { CanalArcade } from '../../src/tools/visao/canal-arcade.ts';
import type { PainelDoCanal } from '../../src/tools/visao/canal-arcade.ts';
import { CHAVE_PRESET } from '../../src/tools/visao/preset-guardado.ts';
import type { Guarda } from '../../src/tools/visao/preset-guardado.ts';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados); // claude---(testes-camadas) o catálogo uma vez por arquivo (compilar os beys custa ~3 s)
const ids = [...dados.beys.keys()].sort();
const git = (arquivo: string): string => execSync(`git show f80447b:${arquivo}`, { encoding: 'utf8', cwd: fileURLToPath(new URL('../..', import.meta.url)) });
const realista = dados.presetsArcade.get('realista')!;

describe('preset Realista: o dado', () => {
  it('carrega sem erro e tem o nome e a fonte', () => {
    expect(dados.erros).toEqual([]);
    expect(realista.nome).toBe('Realista');
    expect(realista.fonte.ref).toContain('f80447b');
  });

  it('os valores são os de git show f80447b:data/tuning/arcade.ts, chave a chave (nem a mais, nem a menos)', () => {
    const antes = Object.fromEntries([...git('data/tuning/arcade.ts').matchAll(/'(arcade\.[\w.]+)':\s*([\d.]+)/g)].map((m) => [m[1]!, Number(m[2])]));
    expect(Object.keys(antes)).toHaveLength(7);
    // claude---(firmeza-eixo) o amortecimento do eixo veio depois de f80447b: no Realista fica desligado (0), como era
    // claude---(testes-padroes) padrão do dono 04-10-2026: a velocidade do jogo é 1× também no Realista (b973a51; em f80447b era 1,25)
    expect(antes['arcade.jogo.velocidade']).toBe(1.25);
    expect(realista.tuning).toEqual({ ...antes, 'arcade.estabilidade.amortecimento': 0, 'arcade.jogo.velocidade': 1 });
  });

  it('desliga exatamente os grupos de data/arcade.ts que não existiam em f80447b', () => {
    const gruposDe = (texto: string): string[] => [...texto.matchAll(/^ {2}(\w+): \{/gm)].map((m) => m[1]!);
    const antes = gruposDe(git('data/arcade.ts'));
    const hoje = Object.keys(dados.arcade!).filter((g) => (GRUPOS_OPCIONAIS as readonly string[]).includes(g));
    expect([...realista.sem].sort()).toEqual(hoje.filter((g) => !antes.includes(g)).sort());
  });
});

describe('preset Realista: a compilação', () => {
  it('regras do arcade de antes, sem hp, dano, atração nem atributos (como em SEM_ARCADE)', () => {
    const a = arcadeDoPreset(dados, 'realista')!;
    // claude---(firmeza-eixo) amortecimento
    expect(a.regras).toMatchObject({ forcaChoque: 75, giroPonta: 0.6, giroPancada: 0.6, firmeza: 0, amortecimento: 0, tracaoPonta: 1 });
    expect(
      [a.regras.hp, a.regras.danoEscala, a.regras.danoTeto, a.regras.danoRampa, a.regras.atracao, a.regras.corpos]
    ).toEqual([null, null, null, null, null, null]);
    expect([a.escalaAr, a.velocidade]).toEqual([0.6, 1]); // claude---(testes-padroes) padrão do dono 04-10-2026: 1× (era 1,25)
  });

  it('não depende do tuning de disco nem do F1 nas chaves dele; preset que não existe = null', () => {
    const mexido = { ...dados, tuning: { ...dados.tuning, 'arcade.choque.forca': 45, 'arcade.giro.ar': 0.3, 'arcade.vida.hp': 2 } };
    expect(arcadeDoPreset(mexido, 'realista')).toEqual(arcadeDoPreset(dados, 'realista'));
    expect(arcadeDoPreset(dados, 'nao-existe')).toBeNull();
  });

  it('uma rodada no Realista tem as regras de dano, atração e hp nulas no mundo', () => {
    const r = novaRodada(criarContexto(dados), ids[0]!, ids[1]!, 7, arcadeDoPreset(dados, 'realista')!);
    expect(r.mundo.arcade).toMatchObject({ forcaChoque: 75, hp: null, danoEscala: null, danoTeto: null, danoRampa: null, atracao: null, corpos: null });
    expect(r.velocidade).toBe(1); // claude---(testes-padroes) padrão do dono 04-10-2026: 1× (era 1,25)
  });
});

function montar(guarda: Guarda | null, replay = false) {
  const painel: PainelDoCanal = { mudar: () => true, valorDe: () => 1, alterada: () => false, salvar: async () => '', digitando: () => false };
  const enviadas: Mensagem[] = [];
  const canal = { postMessage: (m: unknown) => { enviadas.push(P.lerMensagem(m)!); }, onmessage: null as ((e: { data: unknown }) => void) | null };
  const c = new CanalArcade({ painel, ids, indices: [0, 1], lancar: () => {}, semente: () => 1, replay: () => replay }, dados, canal, guarda, catalogo);
  return { c, enviadas };
}
const memoria = (inicial?: string): Guarda & { mapa: Map<string, string> } => {
  const mapa = new Map<string, string>(inicial ? [[CHAVE_PRESET, inicial]] : []);
  return { mapa, getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => { mapa.set(k, v); } };
};

describe('preset Realista: o canal (janela J e tecla B)', () => {
  it('protocolo: a mensagem preset vai e volta; preset estranho é recusado', () => {
    for (const p of P.PRESETS) expect(P.lerMensagem(JSON.parse(JSON.stringify(P.preset(p))))).toEqual(P.preset(p));
    expect(P.lerMensagem({ tipo: 'preset', preset: 'turbo' })).toBeNull();
  });

  it('a escolha vale na próxima rodada; o HUD diz o da rodada e o que vem; o estado leva os dois', async () => {
    const t = montar(memoria());
    expect(t.c.arcade()).toBeUndefined();
    await t.c.tratar(P.preset('realista'));
    expect(t.c.rotulo()).toBe('ARCADE · Realista na próxima rodada');
    const e = t.enviadas.at(-1)!;
    expect(e.tipo === 'estado' && [e.preset, e.presetNaRodada, e.fisicaPura]).toEqual(['realista', 'arcade', false]);
    expect(t.c.arcade()).toEqual(arcadeDoPreset(dados, 'realista'));
    expect(t.c.rotulo()).toBe('REALISTA');
    expect(t.c.linhaHud()).toMatch(/B Arcade\/Realista · preset REALISTA/);
    await t.c.tratar(P.preset('pura'));
    expect(t.c.arcade()).toBe(ARCADE_NEUTRO);
  });

  it('tecla B (escolher) alterna Arcade ↔ Realista; da física pura vai ao Realista', () => {
    const t = montar(memoria('pura'));
    t.c.escolher('realista');
    expect(t.c.arcade()?.regras.forcaChoque).toBe(75);
  });

  it('fica lembrado: guarda com realista abre no Realista; guarda que lança, vazia ou estranha = Arcade', () => {
    const g = memoria();
    montar(g).c.escolher('realista');
    expect(g.mapa.get(CHAVE_PRESET)).toBe('realista');
    expect(montar(g).c.arcade()?.regras.forcaChoque).toBe(75);
    const quebrada: Guarda = { getItem: () => { throw new Error('bloqueado'); }, setItem: () => { throw new Error('bloqueado'); } };
    const q = montar(quebrada);
    expect(q.c.arcade()).toBeUndefined();
    expect(() => q.c.escolher('realista')).not.toThrow();
    for (const g2 of [null, memoria('turbo')]) expect(montar(g2).c.arcade()).toBeUndefined();
  });

  it('no replay a escolha não vale nem é guardada', async () => {
    const g = memoria();
    const r = montar(g, true);
    await r.c.tratar(P.preset('realista'));
    expect(r.c.arcade()).toBeUndefined();
    expect(g.mapa.size).toBe(0);
  });
});

describe('preset Realista: o replay', () => {
  it('um replay gravado no Realista (JSON) reproduz os mesmos hashes e é outro jogo que o Arcade', () => {
    const base = JSON.parse(readFileSync(fileURLToPath(new URL('../replays/arcade-pegasus-libra.json', import.meta.url)), 'utf8')) as Replay;
    const { hashes: _h, ...sem } = base;
    const gravado = JSON.parse(JSON.stringify({ ...sem, ticks: 4000, arcade: arcadeDoPreset(dados, 'realista') })) as Omit<Replay, 'hashes'>;
    expect(gravado.arcade!.regras.firmeza).toBe(0);
    expect(gravado.arcade!.regras.hp).toBeNull();
    expect(numerosArcade(gravado.arcade!.regras).length).toBeGreaterThan(0);
    const a = rodarReplay(gravado, dados), b = rodarReplay(gravado, dados);
    expect(primeiraDivergencia(a, b)).toBeNull();
    expect(rodarReplay({ ...sem, ticks: 4000 }, dados).at(-1)!.hash).not.toBe(a.at(-1)!.hash);
  });
});
