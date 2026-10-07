// claude---(sfx-bonitos)
// A carga do banco CC0 (1,59 MB): com `arcade.som.banco` em 0, nada dele é baixado nem decodificado (só o manifesto e os sons de sempre); ele baixa uma única
// vez, quando a opção liga (a 1ª rodada com ela); e até estar decodificado o `tem` diz que não, para a batalha tocar os sons de hoje em vez de ficar muda.
// O motor roda de verdade; só o `fetch` (que conta os pedidos) e o `AudioContext` (que conta as decodificações) são falsos.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { manifestoBanco } from '../../pipeline/sfx-banco.ts';
import type { Rodada } from '../../src/tools/visao/batalha.ts';
import { NOMES_BANCO } from '../../src/tools/visao/sfx/banco.ts';
import { bancoSom } from '../../src/tools/visao/sfx/banco-estado.ts';
import type { ManifestoSfx } from '../../src/tools/visao/sfx/manifesto.ts';
import { MotorSfx } from '../../src/tools/visao/sfx/motor.ts';
import { Sfx } from '../../src/tools/visao/sfx/sfx.ts';
import type { LimiaresVfx } from '../../src/tools/visao/vfx/niveis.ts';

const som = (url: string) => ({ url, pitch: 1, loop: false });
const DE_SEMPRE: ManifestoSfx = {
  choque_leve_1: som('/sfx/choque_leve_1.wav'), lancamento: som('/sfx/lancamento.wav'), ringout: som('/sfx/ringout.wav'),
  ds3_choque_leve_1: som('/sfx/3ds/bey_hit_mm_soft.wav'),
};
const BANCO = manifestoBanco(new Set(NOMES_BANCO));
const MANIFESTO: ManifestoSfx = { ...DE_SEMPRE, ...BANCO };
const URLS_BANCO = Object.values(BANCO).map((s) => s.url).sort();

let pedidos: string[] = [];
let decodificados = 0;

class AudioContextFalso {
  state = 'running';
  destination = {};
  currentTime = 0;
  createGain() { return { gain: { value: 1, setTargetAtTime: () => {} }, connect: () => {}, disconnect: () => {} }; }
  resume() { return Promise.resolve(); }
  suspend() { return Promise.resolve(); }
  decodeAudioData() { decodificados++; return Promise.resolve({ duration: 0.1 }); }
}

beforeEach(() => {
  pedidos = []; decodificados = 0; bancoSom.cc0 = false;
  vi.stubGlobal('AudioContext', AudioContextFalso);
  vi.stubGlobal('fetch', (url: string) => {
    pedidos.push(url);
    const resposta = url === '/sfx/manifesto.json'
      ? { ok: true, json: () => Promise.resolve(MANIFESTO) }
      : { ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) };
    return Promise.resolve(resposta);
  });
});
afterEach(() => { vi.unstubAllGlobals(); bancoSom.cc0 = false; });

const doBanco = (): string[] => pedidos.filter((u) => u.startsWith('/sfx/cc0/')).sort();
const janela = (): Window => Object.assign(new EventTarget(), { document: new EventTarget() }) as unknown as Window;
/** o gesto do usuário que destrava o AudioContext (e deixa a decodificação andar) */
const destravar = (alvo: Window): void => { alvo.dispatchEvent(new Event('pointerdown')); };
const espera = (ms = 20): Promise<void> => new Promise((r) => setTimeout(r, ms));

describe('carga do banco CC0: o motor', () => {
  it('opção desligada: o boot baixa o manifesto e os sons de sempre (o 3DS inclusive), e do banco nada, nem pedido nem decodificação', async () => {
    const motor = new MotorSfx(), alvo = janela();
    motor.instalarDesbloqueio(alvo);
    await motor.carregar();
    destravar(alvo);
    await vi.waitFor(() => expect(motor.pronto).toBe(true));
    expect(pedidos.sort()).toEqual(['/sfx/manifesto.json', ...Object.values(DE_SEMPRE).map((s) => s.url)].sort());
    expect(doBanco()).toEqual([]);
    expect(decodificados).toBe(Object.keys(DE_SEMPRE).length);
    expect([motor.tem('choque_leve_1'), motor.tem('ds3_choque_leve_1')]).toEqual([true, true]);
    expect(motor.tem('cc0_choque_leve_1')).toBe(false);
  });

  it('carregarBanco baixa e decodifica os 33 numa vez só; chamar de novo não pede nada; e antes de decodificar o `tem` ainda diz não', async () => {
    const motor = new MotorSfx(), alvo = janela();
    motor.instalarDesbloqueio(alvo);
    await motor.carregar();
    await motor.carregarBanco();
    expect(doBanco()).toEqual(URLS_BANCO);
    expect(URLS_BANCO).toHaveLength(33);
    expect(motor.tem('cc0_choque_leve_1')).toBe(false); // baixado, ainda sem contexto destravado: fallback nos sons de hoje, não mudo
    destravar(alvo);
    await vi.waitFor(() => expect(motor.pronto).toBe(true));
    expect(decodificados).toBe(Object.keys(DE_SEMPRE).length + 33);
    expect(NOMES_BANCO.every((n) => motor.tem(`cc0_${n}`))).toBe(true);
    const antes = pedidos.length;
    await motor.carregarBanco();
    expect(pedidos).toHaveLength(antes);
  });

  it('pedido com o boot ainda andando espera o manifesto (não perde o banco): 33 pedidos, sem duplicar', async () => {
    const motor = new MotorSfx();
    const boot = motor.carregar();
    await Promise.all([boot, motor.carregarBanco()]);
    expect(doBanco()).toEqual(URLS_BANCO);
  });

  it('sem manifesto no servidor (npm run sfx não rodou), carregarBanco não pede nada e não quebra', async () => {
    vi.stubGlobal('fetch', (url: string) => { pedidos.push(url); return Promise.resolve({ ok: false }); });
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const motor = new MotorSfx();
    await motor.carregar();
    await motor.carregarBanco();
    expect(pedidos).toEqual(['/sfx/manifesto.json']);
    vi.restoreAllMocks();
  });
});

describe('carga do banco CC0: o Sfx (a opção decide)', () => {
  const rodada = {} as Rodada, limiares = {} as LimiaresVfx;

  it('com a opção em 0, rodadas e rodadas depois, nenhum pedido do banco; ligada, a 1ª rodada baixa os 33 e as seguintes não repetem', async () => {
    const sfx = new Sfx(limiares, janela());
    await vi.waitFor(() => expect(pedidos).toContain('/sfx/choque_leve_1.wav')); // o boot terminou
    sfx.novaRodada(rodada); sfx.novaRodada({} as Rodada); sfx.novaRodada({} as Rodada);
    await espera();
    expect(doBanco()).toEqual([]);
    bancoSom.cc0 = true;
    sfx.novaRodada({} as Rodada);
    await vi.waitFor(() => expect(doBanco()).toEqual(URLS_BANCO));
    sfx.novaRodada({} as Rodada); sfx.novaRodada({} as Rodada);
    await espera();
    expect(doBanco()).toEqual(URLS_BANCO);
  });

  it('opção ligada desde o início (?bancosom=1): a 1ª rodada espera o boot e baixa o banco uma vez', async () => {
    bancoSom.cc0 = true;
    const sfx = new Sfx(limiares, janela());
    sfx.novaRodada(rodada); // antes de o boot terminar
    await vi.waitFor(() => expect(doBanco()).toEqual(URLS_BANCO));
    expect(pedidos.filter((u) => u === '/sfx/manifesto.json')).toHaveLength(1);
  });
});
