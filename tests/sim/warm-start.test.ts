// claude---(manifold)
// Warm start: o casamento por proximidade no mundo (dentro do par, normal quase igual) e o encanamento
// (num contato parado, todo ponto casa com o do passo anterior e começa do impulso final dele).
import { describe, it, expect } from 'vitest';
import { v, len, sub, scale } from '../../src/core/vec3.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo, hashMundo } from '../../src/sim/mundo.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import type { ContatoImpulso } from '../../src/sim/impulsos.ts';
import { CONTATO_PADRAO } from '../../src/sim/manifold.ts';
import { casar } from '../../src/sim/warm-start.ts';
import type { Guardado } from '../../src/sim/warm-start.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

const corpo = criarCorpo(specTeste());
const contato = (x: number, nx = 0): ContatoImpulso => ({
  a: corpo, b: null, ponto: v(x, 0, 0), normal: v(nx, Math.sqrt(1 - nx * nx), 0), profundidade: 0, atrito: 0, restituicao: 0, raioGiro: 0,
});
const guardado = (x: number, jn: number, nx = 0): Guardado => ({ ...contato(x, nx), jn, jt: v(jn / 10, 0, 0) });

describe('warm start: casamento', () => {
  it('o mais perto a menos de 1 mm casa, cada antigo uma vez só, na ordem dos novos; longe ou normal virada não casa', () => {
    const antigos = [guardado(0, 1), guardado(0.0004, 2), guardado(0.01, 3), guardado(0.02, 4, 0.9)];
    const r = casar([contato(0.0003), contato(0.0001), contato(0.005), contato(0.02)], antigos, { ...CONTATO_PADRAO, fatorWarmStart: 0.5 });
    expect(r.map((a) => a?.jn ?? null)).toEqual([1, 0.5, null, null]); // 0,3 mm → o de 0,4 mm; 0,1 mm → o de 0
    expect(r[0]!.jt).toEqual(v(0.1, 0, 0));
  });
});

describe('warm start: encanamento', () => {
  it('bey deitado na borda da roda, girando sem atrito: os pontos casam passo a passo e partem do impulso final do anterior', () => {
    // a borda gira através do ponto mais baixo: o ponto de contato fica quase parado no mundo
    // o padrão é desligado
    const m = criarMundo(
      {
        chao: criarChaoPlano(), beys: [specTeste({ ponta: { atrito: 0 } })], semente: 1, materiais: tabelaUniforme({ atrito: 0, restituicao: 0 }),
        contato: { warmStart: true }
      }
    );
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(100, (50 * Math.PI) / 180) });
    for (let i = 0; i < 300; i++) passo(m); // assenta só na borda (a ponta sobe)
    let pontos = 0, casados = 0;
    for (let i = 0; i < 100; i++) {
      const antes = m.cacheContatos.get(1); // roda do corpo 0: n² + 0 = 1
      passo(m);
      const g = m.ultimoPasso!.coleta.grupos.find((x) => x.chave === 1);
      if (!g || !antes) continue;
      // claude---(manifold) o impulso de partida que o laço recebeu (aquecimento), conferido contra o ponto
      // antigo mais perto, achado aqui sem o casar
      const novos = m.ultimoPasso!.coleta.contatos.slice(g.inicio, g.fim);
      const recebido = m.ultimoPasso!.aquecimento!.slice(g.inicio, g.fim);
      pontos += novos.length;
      novos.forEach((k, i) => {
        const perto = antes.filter((x) => len(sub(x.ponto, k.ponto)) < m.contato.raioCasamento);
        if (perto.length !== 1) return; // o caso simples: um antigo só por perto
        const a = recebido[i];
        expect(a).not.toBeNull();
        casados++;
        expect(a!.jn).toBe(perto[0]!.jn * m.contato.fatorWarmStart);
        expect(a!.jt).toEqual(scale(perto[0]!.jt, m.contato.fatorWarmStart));
      });
    }
    expect(pontos).toBeGreaterThan(50);
    expect(casados / pontos).toBeGreaterThan(0.99);
  });
});

// claude---(manifold) rodada 3: com o warm start ligado, o cache é estado entre ticks e entra no hash
describe('warm start: hash', () => {
  const cena = (warmStart: boolean) => {
    const m = criarMundo(
      {
        chao: criarChaoPlano(), beys: [specTeste({ ponta: { atrito: 0 } })], semente: 1, materiais: tabelaUniforme({ atrito: 0, restituicao: 0 }),
        contato: { warmStart }
      }
    );
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(100, (50 * Math.PI) / 180) });
    for (let i = 0; i < 300; i++) passo(m);
    return m;
  };

  it('ligado: o mesmo estado dos corpos com outro cache dá outro hash', () => {
    const m = cena(true);
    expect(m.cacheContatos.size).toBeGreaterThan(0);
    const h = hashMundo(m);
    m.cacheContatos = new Map();
    expect(hashMundo(m)).not.toBe(h);
  });

  it('desligado: o cache não entra (fica vazio) e o hash é o de antes', () => {
    const m = cena(false);
    expect(m.cacheContatos.size).toBe(0);
    const h = hashMundo(m);
    m.cacheContatos = new Map([[1, []]]);
    expect(hashMundo(m)).toBe(h);
  });
});
