// claude---(selecao-hud) a lógica do HUD novo que não é desenho: a marca da troca lida do dado, o limite da chamada e o feed.
import { describe, expect, it } from 'vitest';
import { faixaRpm, fonte } from '../../src/content/autoria.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import type { Tip } from '../../src/content/tipos.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { DT } from '../../src/sim/mundo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { LimiteChamada } from '../../src/tools/visao/hud/chamada.ts';
import { LeitorDeFatos } from '../../src/tools/visao/hud/eventos.ts';
import { ESCALA_RPM, fracaoDaBarra, marcasDeTroca } from '../../src/tools/visao/hud/marcas.ts';
import { limiaresDe } from '../../src/tools/visao/vfx/niveis.ts';

const dados = await carregarDadosNode();

describe('marca da troca de ponta na barra', () => {
  it('F:D marca os 2500 rpm do dado; ponta que não troca não marca', () => {
    expect(marcasDeTroca(compilarBey('big-bang-pegasis-f-d', dados))).toEqual([2500]);
    expect(marcasDeTroca(compilarBey('storm-pegasus-105rf', dados))).toEqual([]);
  });
  it('acompanha o dado: mudar a troca da F:D em data/ muda a marca (nada escrito à mão)', () => {
    const fd = dados.tips.get('f-d') as Tip;
    const tips = new Map(dados.tips).set('f-d', { ...fd, troca: { ...fd.troca!, abaixoDe: faixaRpm(3100, 3100, fonte('design', 'teste')) } });
    expect(marcasDeTroca(compilarBey('big-bang-pegasis-f-d', { ...dados, tips }))).toEqual([3100]);
  });
  it('o modo K entra: o Diablo no Ultimate Balance tem a cadeia de trocas do X:D', () => {
    const ub = marcasDeTroca(compilarBey('diablo-nemesis-x-d', dados, 'ub'));
    expect(ub.length).toBe(2);
    expect(ub[0]!).toBeGreaterThan(ub[1]!);
    expect(marcasDeTroca(compilarBey('diablo-nemesis-x-d', dados))).toEqual([]);
  });
  it('a barra satura na escala de design', () => {
    expect(ESCALA_RPM).toBe(5500);
    expect(fracaoDaBarra(2750)).toBeCloseTo(0.5, 12);
    expect(fracaoDaBarra(9000)).toBe(1);
    expect(fracaoDaBarra(-1)).toBe(0);
  });
});

describe('limite de frequência da chamada de impacto', () => {
  it('só a partir de forte; dentro do intervalo suprime; depois libera; rodada nova zera', () => {
    const c = new LimiteChamada(6);
    expect(c.pedir(1, 2)).toBe(false); // médio não chama
    expect(c.pedir(1, 3)).toBe(true);
    expect(c.pedir(4, 4)).toBe(false); // nem o fortíssimo fura o intervalo
    expect(c.pedir(6.99, 3)).toBe(false);
    expect(c.pedir(7, 3)).toBe(true);
    c.novaRodada();
    expect(c.pedir(0.5, 3)).toBe(true);
  });
});

describe('feed de eventos pelos fatos', () => {
  const l = limiaresDe(dados.vfx!);
  const choque = (tick: number, impulso: number): Fato => ({ tick, tipo: 'choque', a: 0, b: 1, impulso, materiais: ['metal', 'metal'] });
  it('lê só os fatos novos; choque abaixo de leve fica de fora; saída e parada entram', () => {
    const leitor = new LeitorDeFatos(l);
    const fatos: Fato[] = [{ tick: 0, tipo: 'lancou', corpo: 0 }, choque(100, l.impulsoBeyBey.leve / 2), choque(2000, l.impulsoBeyBey.forte)];
    const a = leitor.novos(fatos);
    expect(a.map((e) => e.texto)).toEqual(['Choque forte']);
    expect(a[0]!.nivel).toBe(3);
    expect(a[0]!.t).toBeCloseTo(2000 * DT, 12);
    expect(a[0]!.detalhe).toBe('metal × metal');
    fatos.push({ tick: 3000, tipo: 'saiu', corpo: 1, saida: 2 });
    expect(leitor.novos(fatos).map((e) => e.texto)).toEqual(['Azul saiu do estádio']);
    expect(leitor.novos(fatos)).toEqual([]);
    leitor.reiniciar();
    expect(leitor.novos([{ tick: 9, tipo: 'parou', corpo: 0, motivo: 'sem-giro' }]).map((e) => e.texto)).toEqual(['Vermelho parou (sem giro)']);
  });
  it('usa o impulso livre (o do VFX) quando a regra arcade capou o choque', () => {
    const leitor = new LeitorDeFatos(l);
    const f: Fato = { tick: 5, tipo: 'choque', a: 0, b: 1, impulso: 0.001, impulsoLivre: l.impulsoBeyBey.fortissimo, materiais: ['borracha', 'metal'] };
    expect(leitor.novos([f])[0]!.nivel).toBe(4);
  });
});
