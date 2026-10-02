// claude---(manifold)
// Warm start: o casamento por proximidade no mundo (dentro do par, normal quase igual) e o encanamento
// (num contato parado, todo ponto casa com o do passo anterior e começa do impulso final dele).
import { describe, it, expect } from 'vitest';
import { v, len, sub } from '../../src/core/vec3.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo } from '../../src/sim/mundo.ts';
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
    const m = criarMundo({ chao: criarChaoPlano(), beys: [specTeste({ ponta: { atrito: 0 } })], semente: 1, materiais: tabelaUniforme({ atrito: 0, restituicao: 0 }), contato: { warmStart: true } }); // o padrão é desligado
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(100, (50 * Math.PI) / 180) });
    for (let i = 0; i < 300; i++) passo(m); // assenta só na borda (a ponta sobe)
    let pontos = 0, casados = 0;
    for (let i = 0; i < 100; i++) {
      const antes = m.cacheContatos.get(1); // roda do corpo 0: n² + 0 = 1
      passo(m);
      const g = m.ultimoPasso!.coleta.grupos.find((x) => x.chave === 1);
      if (!g || !antes) continue;
      const novos = m.ultimoPasso!.coleta.contatos.slice(g.inicio, g.fim);
      const inicio = casar(novos, antes, m.contato);
      pontos += novos.length;
      inicio.forEach((a, k) => {
        if (!a) return;
        casados++;
        const velho = antes.find((x) => len(sub(x.ponto, novos[k]!.ponto)) < m.contato.raioCasamento)!;
        expect(a.jn).toBe(velho.jn * m.contato.fatorWarmStart);
      });
    }
    expect(pontos).toBeGreaterThan(50);
    expect(casados / pontos).toBeGreaterThan(0.99);
  });
});
