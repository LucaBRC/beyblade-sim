// claude---(ray-striker)
// Toggle fisica.pontaCsComposta (padrão desligado, sem arquivo de tuning): desligado, nenhum spec compilado tem `anel` e a CS é a de hoje (μ 0,80, raioGiro
// 0,3 mm); ligado, só os beys da CS ganham o anel, e o ápice tem o atrito, o raioGiro e o raio da S calibrada (A1 do Crítico: "em pé = S").
import { describe, it, expect } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const dados = await carregarDadosNode();
const CS = [...dados.beys.values()].filter((b) => b.pecas.tip === 'cs').map((b) => b.id); // todo bey com a ponta CS
const S = 'flame-sagittario-c145s';

/** compila todos os beys com o toggle no valor dado (e restaura o tuning) */
function compilarTodos(toggle: number | undefined) {
  const antes = dados.tuning['fisica.pontaCsComposta'];
  if (toggle === undefined) delete dados.tuning['fisica.pontaCsComposta']; else dados.tuning['fisica.pontaCsComposta'] = toggle;
  try {
    return new Map([...dados.beys.keys()].map((id) => [id, compilarBey(id, dados).ponta] as const));
  } finally {
    if (antes === undefined) delete dados.tuning['fisica.pontaCsComposta']; else dados.tuning['fisica.pontaCsComposta'] = antes;
  }
}

describe('ponta composta da CS: o toggle', () => {
  it('há beys com a CS (o Ray Unicorno entre eles)', () => { expect(CS).toContain('ray-unicorno-d125cs'); expect(CS.length).toBeGreaterThanOrEqual(2); });

  const sem = compilarTodos(undefined), zero = compilarTodos(0), ligado = compilarTodos(1);

  it('desligado (sem tuning, o meio da faixa 0,5; ou 0): nenhum spec tem `anel` e os dois são iguais', () => {
    for (const [id, p] of sem) { expect('anel' in p, id).toBe(false); expect(zero.get(id), id).toEqual(p); }
  });

  it('desligado, a CS é a de hoje: μ 0,80 e raioGiro 0,3 mm', () => {
    for (const id of CS) {
      expect(sem.get(id)!.atrito).toBeCloseTo(0.8, 12);
      expect(sem.get(id)!.raioGiro).toBeCloseTo(0.0003, 12);
    }
  });

  it('ligado, só os beys com a CS mudam; o resto é bit a bit igual ao desligado', () => {
    for (const [id, p] of ligado) if (!CS.includes(id)) expect(p, id).toEqual(sem.get(id));
    for (const id of CS) expect(ligado.get(id), id).not.toEqual(sem.get(id));
  });

  it('ligado, a CS tem o anel de 2,73 mm a 0,6 mm do fundo, com atrito de borracha e raioGiro de borracha', () => {
    for (const id of CS) {
      const a = ligado.get(id)!.anel!;
      expect(a.raio).toBeCloseTo(0.00273, 12);
      expect(a.folga).toBeCloseTo(0.0006, 12);
      expect(a.atrito).toBeGreaterThanOrEqual(0.6);
      expect(a.atrito).toBeLessThanOrEqual(1.0);
      expect(a.raioGiro).toBeGreaterThan(0);
      expect(a.raioGiro).toBeLessThanOrEqual(0.0005);
      expect(a.correcaoMaxima).toBeGreaterThanOrEqual(0.03);
      expect(a.correcaoMaxima).toBeLessThanOrEqual(0.07);
    }
  });

  it('A1: ligado, o ápice da CS tem o raio, o μ e o raioGiro da S (a S calibrada, no mesmo corpo)', () => {
    const s = ligado.get(Array.from(ligado.keys()).find((id) => id === S)!)!;
    for (const id of CS) {
      const p = ligado.get(id)!;
      expect(p.forma).toBe('afiada');
      expect(p.raio).toBeCloseTo(s.raio, 12);
      expect(p.atrito).toBeCloseTo(s.atrito, 12);
      expect(p.raioGiro).toBeCloseTo(s.raioGiro, 12);
    }
  });

  it('o spec compilado ligado não leva `anel` em nenhuma ponta de troca ou de outra forma (só os beys com a CS)', () => {
    expect([...ligado].filter(([, p]) => 'anel' in p).map(([id]) => id).sort()).toEqual([...CS].sort());
  });
});
