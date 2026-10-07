// claude---(hybrid-regra)
// O par exclusivo Proto ↔ Nemesis X (decisão do Crivo sobre a Beywiki, delegada pelo dono em 07-10-2026) e o resto do Hybrid, que é homogêneo:
// toda outra roda × clear wheel do sistema pré-4D encaixa, sem erro nem aviso.
import { describe, expect, it } from 'vitest';
import { montarCombo } from '../../src/content/oficina-combo.ts';
import { PARES_EXCLUSIVOS, validarEncaixe } from '../../src/content/oficina-encaixe.ts';
import { pecasDisponiveis } from '../../src/content/oficina-pecas.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const dados = await carregarDadosNode();
const doProto = { pecas: { ...dados.beys.get('proto-nemesis-ad145d')!.pecas } };
const doStorm = { pecas: { ...dados.beys.get('storm-pegasus-105rf')!.pecas } };

describe('oficina: o par exclusivo (Proto ↔ Nemesis X)', () => {
  it('cada par da regra existe nos dados e é de um bey de fábrica que usa os dois lados', () => {
    expect(PARES_EXCLUSIVOS.length).toBeGreaterThan(0);
    for (const { metalWheel, clearWheel } of PARES_EXCLUSIVOS) {
      expect(dados.metalWheels.has(metalWheel), metalWheel).toBe(true);
      expect(dados.clearWheels.has(clearWheel), clearWheel).toBe(true);
      const juntos = [...dados.beys.values()].filter((b) => b.pecas.metalWheel === metalWheel && b.pecas.clearWheel === clearWheel);
      expect(juntos.length, `${metalWheel} + ${clearWheel}`).toBeGreaterThan(0);
    }
  });

  it('(a) a proto com outra clear wheel (a pegasus) dá erro, que diz o par; o combo não monta', () => {
    const pecas = { ...doProto.pecas, clearWheel: 'pegasus' };
    const e = validarEncaixe(dados, pecas);
    expect(e.erros).toEqual([expect.stringMatching(/roda 'proto' e clear wheel 'pegasus': a proto só monta com a nemesis-x/)]);
    expect(e.avisos).toEqual([]);
    const r = montarCombo(dados, pecas);
    expect(r.ok).toBe(false);
  });

  it('(b) a nemesis-x com outra roda (a storm) dá erro, que diz o par; o combo não monta', () => {
    const pecas = { ...doStorm.pecas, face: 'nemesis-x', clearWheel: 'nemesis-x' };
    const e = validarEncaixe(dados, pecas);
    expect(e.erros).toEqual([expect.stringMatching(/clear wheel 'nemesis-x' e roda 'storm': a nemesis-x só monta com a proto/)]);
    expect(montarCombo(dados, pecas).ok).toBe(false);
  });

  it('o par é erro, não aviso: o `sistemaEstrito` não muda o resultado, e o erro vem junto com o das outras regras', () => {
    const pecas = { ...doProto.pecas, clearWheel: 'pegasus' };
    expect(validarEncaixe(dados, pecas, [], true).erros).toEqual(validarEncaixe(dados, pecas).erros);
  });

  it('(c) e (d) o proto-nemesis-ad145d e todo bey de fábrica encaixam sem erro nem aviso, também no `sistemaEstrito`', () => {
    for (const b of dados.beys.values()) {
      for (const estrito of [false, true]) {
        expect(validarEncaixe(dados, b.pecas, b.modos, estrito), `${b.id} estrito=${estrito}`).toEqual({ erros: [], avisos: [] });
      }
    }
    const r = montarCombo(dados, doProto.pecas);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.avisos).toEqual([]);
  });

  // claude---(hybrid-regra) fixa a decisão "o Hybrid é homogêneo": só a proto e a nemesis-x têm par; as outras rodas e clear wheels do HWS se cruzam
  it('(e) as rodas e as clear wheels Hybrid se cruzam sem erro nem aviso (16 combos), mais evil + kerbecs e mercury + pegasus', () => {
    const rodas = ['mercury', 'twisted', 'evil', 'grand'], clears = ['anubius', 'tempo', 'befall', 'cetus'];
    const pares = [...rodas.flatMap((r) => clears.map((c) => [r, c] as const)), ['evil', 'kerbecs'] as const, ['mercury', 'pegasus'] as const];
    for (const [roda, clear] of pares) {
      expect(dados.metalWheels.has(roda) && dados.clearWheels.has(clear), `${roda} + ${clear} existem`).toBe(true);
      const pecas = { face: dados.faces.has(clear) ? clear : 'pegasus', clearWheel: clear, metalWheel: roda, track: '85', tip: 'xf' };
      expect(validarEncaixe(dados, pecas, [], true), `${roda} + ${clear}`).toEqual({ erros: [], avisos: [] });
      expect(montarCombo(dados, pecas).ok, `${roda} + ${clear}`).toBe(true);
    }
  });
});

describe('oficina: a lista de peças respeita o par', () => {
  it('com a proto escolhida, só a nemesis-x é clear wheel livre; com a nemesis-x, só a proto é roda livre', () => {
    const livres = (enc: 'clearWheel' | 'metalWheel') => pecasDisponiveis(dados, doProto, enc).filter((p) => p.bloqueio === null).map((p) => p.id);
    expect(livres('clearWheel')).toEqual(['nemesis-x']);
    expect(livres('metalWheel')).toEqual(['proto']);
  });

  it('com a storm e a pegasus, a nemesis-x (clear wheel) e a proto (roda) saem bloqueadas, com o motivo curto "par exclusivo"', () => {
    const clear = pecasDisponiveis(dados, doStorm, 'clearWheel').find((p) => p.id === 'nemesis-x')!;
    const roda = pecasDisponiveis(dados, doStorm, 'metalWheel').find((p) => p.id === 'proto')!;
    expect(clear.bloqueio?.curto).toBe('par exclusivo');
    expect(roda.bloqueio?.curto).toBe('par exclusivo');
    expect(clear.bloqueio?.completo).toMatch(/a nemesis-x só monta com a proto/);
  });
});
